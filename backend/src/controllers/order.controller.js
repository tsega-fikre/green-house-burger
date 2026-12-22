import { prisma } from '../lib/prisma.js';
import { emitToRoom } from '../socket/socket.js';

const generateOrderNumber = () => {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `ORD-${ts}-${rand}`;
};

// ─── Customer: place dine-in order ───────────────────────────────────────────
export const placeDineInOrder = async (req, res, next) => {
  try {
    const { qrToken, items, specialNotes, guestName, guestPhone } = req.body;

    const table = await prisma.table.findUnique({
      where: { qrToken },
      include: { waiter: true },
    });
    if (!table) return res.status(404).json({ message: 'Invalid QR code' });
    if (!table.waiterId) return res.status(400).json({ message: 'No waiter assigned to this table' });

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: items.map((i) => i.menuItemId) }, isAvailable: true },
    });

    if (menuItems.length !== items.length)
      return res.status(400).json({ message: 'Some items are unavailable' });

    let subtotal = 0;
    const orderItems = items.map((i) => {
      const mi = menuItems.find((m) => m.id === i.menuItemId);
      const itemSubtotal = mi.price * i.quantity;
      subtotal += itemSubtotal;
      return {
        menuItemId: i.menuItemId,
        quantity: i.quantity,
        unitPrice: mi.price,
        subtotal: itemSubtotal,
        notes: i.notes || null,
      };
    });

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        type: 'DINE_IN',
        status: 'PENDING',
        customerId: req.user?.id || null,
        guestName: guestName || null,
        guestPhone: guestPhone || null,
        tableId: table.id,
        waiterId: table.waiterId,
        subtotal,
        totalAmount: subtotal,
        specialNotes: specialNotes || null,
        orderItems: { create: orderItems },
      },
      include: {
        orderItems: { include: { menuItem: true } },
        table: true,
        waiter: { select: { id: true, name: true } },
      },
    });

    await prisma.table.update({ where: { id: table.id }, data: { status: 'OCCUPIED' } });

    // Notify the assigned waiter
    const io = req.app.get('io');
    emitToRoom(io, `waiter:${table.waiterId}`, 'order:new_dine_in', {
      order,
      message: `Table ${table.number} placed a new order`,
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// ─── Customer: place delivery order ──────────────────────────────────────────
export const placeDeliveryOrder = async (req, res, next) => {
  try {
    const { items, specialNotes, guestName, guestPhone, guestAddress, guestLat, guestLng } = req.body;

    const settings = await prisma.restaurantSettings.findFirst();
    const deliveryFee = settings?.deliveryFee || 50;

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: items.map((i) => i.menuItemId) }, isAvailable: true },
    });
    if (menuItems.length !== items.length)
      return res.status(400).json({ message: 'Some items are unavailable' });

    let subtotal = 0;
    const orderItems = items.map((i) => {
      const mi = menuItems.find((m) => m.id === i.menuItemId);
      const itemSubtotal = mi.price * i.quantity;
      subtotal += itemSubtotal;
      return { menuItemId: i.menuItemId, quantity: i.quantity, unitPrice: mi.price, subtotal: itemSubtotal, notes: i.notes || null };
    });

    // Calculate booking fee
    let bookingFee = 100;
    if (settings) {
      bookingFee = settings.bookingFeeType === 'percentage'
        ? (subtotal * settings.bookingFeeValue) / 100
        : settings.bookingFeeValue;
    }

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        type: 'DELIVERY',
        status: 'PENDING',
        customerId: req.user?.id || null,
        guestName: guestName || null,
        guestPhone,
        guestAddress,
        guestLat: guestLat ? parseFloat(guestLat) : null,
        guestLng: guestLng ? parseFloat(guestLng) : null,
        subtotal,
        deliveryFee,
        bookingFee,
        totalAmount: subtotal + deliveryFee + bookingFee,
        specialNotes: specialNotes || null,
        orderItems: { create: orderItems },
      },
      include: { orderItems: { include: { menuItem: true } } },
    });

    // Notify admin
    const io = req.app.get('io');
    emitToRoom(io, 'admin', 'order:new_delivery', { order, message: 'New delivery order received' });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// ─── Customer: submit payment proof ──────────────────────────────────────────
export const submitPaymentProof = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { paymentMethod, transactionId } = req.body;
    const receiptScreenshot = req.file ? `/uploads/receipts/${req.file.filename}` : null;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.type !== 'DELIVERY') return res.status(400).json({ message: 'Only delivery orders require payment proof' });

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentMethod,
        transactionId,
        receiptScreenshot,
        status: 'WAITING_FOR_PAYMENT_VERIFICATION',
      },
    });

    const io = req.app.get('io');
    emitToRoom(io, 'admin', 'order:payment_submitted', { order: updated, message: `Order ${order.orderNumber} payment submitted` });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// ─── Customer: track order ────────────────────────────────────────────────────
export const trackOrder = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: {
        orderItems: { include: { menuItem: { select: { name: true, image: true } } } },
        table: { select: { number: true } },
        waiter: { select: { name: true } },
        driver: { select: { name: true, phone: true } },
        rating: { select: { id: true } },
      },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// ─── Customer: confirm delivery received ─────────────────────────────────────
export const confirmDelivery = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'DELIVERED')
      return res.status(400).json({ message: 'Order has not been delivered yet' });
    // Only the customer who placed the order (or a guest by orderId knowledge) can confirm
    if (order.customerId && req.user?.id && order.customerId !== req.user.id)
      return res.status(403).json({ message: 'Not authorised to confirm this order' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'COMPLETED' },
    });

    const io = req.app.get('io');
    emitToRoom(io, `driver:${order.driverId}`, 'order:confirmed_by_customer', { orderId: order.id });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// ─── Customer: get my orders ──────────────────────────────────────────────────
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.user.id },
      include: { orderItems: { include: { menuItem: { select: { name: true, image: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};
