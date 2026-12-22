import { prisma } from '../lib/prisma.js';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Generate a professional table code like "GH-T02" or "GH-A7"
const generateTableCode = (tableNumber) => {
  // Format: GH-T<zero-padded-table-number>
  // e.g. table 2 → GH-T02, table 12 → GH-T12
  const padded = String(tableNumber).padStart(2, '0');
  return `GH-T${padded}`;
};

export const getTables = async (req, res, next) => {
  try {
    const tables = await prisma.table.findMany({
      include: {
        waiter: { select: { id: true, name: true } },
        _count: { select: { orders: { where: { status: { in: ['PENDING','ACCEPTED','CONFIRMED','PREPARING'] } } } } },
      },
      orderBy: { number: 'asc' },
    });
    res.json(tables);
  } catch (err) {
    next(err);
  }
};

export const getTableByQrToken = async (req, res, next) => {
  try {
    const table = await prisma.table.findUnique({
      where: { qrToken: req.params.token },
      include: { waiter: { select: { id: true, name: true } } },
    });
    if (!table) return res.status(404).json({ message: 'Invalid QR code' });
    res.json(table);
  } catch (err) {
    next(err);
  }
};

export const getTableByCode = async (req, res, next) => {
  try {
    // Accept with or without dash: "GHT02", "GH-T02", "ght02" all work
    const raw = req.params.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    // Reconstruct canonical form: first 2 letters + dash + rest
    // e.g. "GHT02" → "GH-T02"
    let canonical = raw;
    if (raw.length >= 4 && !raw.includes('-')) {
      canonical = raw.slice(0, 2) + '-' + raw.slice(2);
    }

    let table = await prisma.table.findUnique({
      where: { tableCode: canonical },
      include: { waiter: { select: { id: true, name: true } } },
    });
    // Also try raw (in case stored without dash)
    if (!table) {
      table = await prisma.table.findUnique({
        where: { tableCode: raw },
        include: { waiter: { select: { id: true, name: true } } },
      });
    }
    if (!table) return res.status(404).json({ message: 'Invalid table code' });
    res.json(table);
  } catch (err) {
    next(err);
  }
};

export const createTable = async (req, res, next) => {
  try {
    const { number, capacity, waiterId } = req.body;
    const qrToken = uuidv4();
    const qrUrl = `${CLIENT_URL}/table/${qrToken}`;
    const qrCode = await QRCode.toDataURL(qrUrl);

    // Generate a unique tableCode based on table number: GH-T02
    let tableCode;
    let attempts = 0;
    const baseCode = generateTableCode(parseInt(number));
    tableCode = baseCode;
    // If somehow already taken (shouldn't happen with table numbers), append random suffix
    let existing = await prisma.table.findUnique({ where: { tableCode } });
    while (existing && attempts < 20) {
      const suffix = String.fromCharCode(65 + attempts); // A, B, C…
      tableCode = `${baseCode}${suffix}`;
      existing = await prisma.table.findUnique({ where: { tableCode } });
      attempts++;
    }

    const table = await prisma.table.create({
      data: {
        number: parseInt(number),
        capacity: parseInt(capacity) || 4,
        waiterId: waiterId || null,
        qrToken,
        qrCode,
        tableCode,
      },
      include: { waiter: { select: { id: true, name: true } } },
    });
    res.status(201).json(table);
  } catch (err) {
    next(err);
  }
};

export const updateTable = async (req, res, next) => {
  try {
    const { capacity, waiterId, status } = req.body;
    const data = {};
    if (capacity !== undefined) data.capacity = parseInt(capacity);
    if (waiterId !== undefined) data.waiterId = waiterId || null;
    if (status !== undefined) data.status = status;

    const table = await prisma.table.update({
      where: { id: req.params.id },
      data,
      include: { waiter: { select: { id: true, name: true } } },
    });
    res.json(table);
  } catch (err) {
    next(err);
  }
};

export const regenerateQr = async (req, res, next) => {
  try {
    const qrToken = uuidv4();
    const qrUrl = `${CLIENT_URL}/table/${qrToken}`;
    const qrCode = await QRCode.toDataURL(qrUrl);

    const table = await prisma.table.update({
      where: { id: req.params.id },
      data: { qrToken, qrCode },
    });
    res.json(table);
  } catch (err) {
    next(err);
  }
};

export const deleteTable = async (req, res, next) => {
  try {
    await prisma.table.delete({ where: { id: req.params.id } });
    res.json({ message: 'Table deleted' });
  } catch (err) {
    next(err);
  }
};

// Returns a self-contained HTML page for printing the table card
export const printTableCard = async (req, res, next) => {
  try {
    const table = await prisma.table.findUnique({
      where: { id: req.params.id },
      include: { waiter: { select: { name: true } } },
    });
    if (!table) return res.status(404).json({ message: 'Table not found' });

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Table ${table.number} — Green House Burger</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #fff; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    .card {
      width: 85mm; padding: 8mm;
      border: 2px solid #006633; border-radius: 6mm;
      text-align: center; page-break-inside: avoid;
    }
    .brand { color: #006633; font-size: 11pt; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 1mm; }
    .tagline { color: #888; font-size: 7pt; margin-bottom: 4mm; }
    .divider { border: none; border-top: 1px dashed #ccc; margin: 3mm 0; }
    .table-label { font-size: 9pt; color: #555; font-weight: 600; margin-bottom: 1mm; }
    .table-number { font-size: 28pt; font-weight: 900; color: #006633; line-height: 1; }
    .waiter { font-size: 8pt; color: #777; margin-top: 1mm; }
    .qr-wrap { margin: 4mm auto; display: inline-block; padding: 3mm; border: 1px solid #ddd; border-radius: 3mm; }
    .qr-wrap img { width: 45mm; height: 45mm; display: block; }
    .code-label { font-size: 7.5pt; color: #888; margin-top: 2mm; }
    .code { font-size: 16pt; font-weight: 900; color: #006633; letter-spacing: 3px; margin: 1mm 0; }
    .hint { font-size: 7pt; color: #aaa; margin-top: 2mm; }
    @media print {
      body { background: white; }
      .card { border-color: #006633; }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">🌿 Green House Burger</div>
    <div class="tagline">Fresh &amp; Sustainable Dining</div>
    <hr class="divider" />
    <div class="table-label">🍽️ TABLE</div>
    <div class="table-number">${String(table.number).padStart(2, '0')}</div>
    ${table.waiter ? `<div class="waiter">Waiter: ${table.waiter.name}</div>` : ''}
    <hr class="divider" />
    <div class="qr-wrap">
      <img src="${table.qrCode}" alt="QR Code" />
    </div>
    <div class="code-label">Table Code</div>
    <div class="code">${table.tableCode || ''}</div>
    <div class="hint">Scan QR or enter code at greenhouseburger.com</div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) {
    next(err);
  }
};
