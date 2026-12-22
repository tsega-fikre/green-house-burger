import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcryptjs';
import { emitToRoom } from '../socket/socket.js';

// ─── Staff management ─────────────────────────────────────────────────────────
export const getStaff = async (req, res, next) => {
  try {
    const { role } = req.query;
    const where = role ? { role } : { role: { in: ['WAITER', 'KITCHEN', 'DRIVER'] } };
    const staff = await prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    res.json(staff);
  } catch (err) {
    next(err);
  }
};

export const createStaff = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const allowed = ['WAITER', 'KITCHEN', 'DRIVER', 'ADMIN'];
    if (!allowed.includes(role)) return res.status(400).json({ message: 'Invalid role' });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, phone, password: hashed, role },
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true },
    });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
};

export const updateStaff = async (req, res, next) => {
  try {
    const { name, phone, isActive, password } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (isActive !== undefined) data.isActive = isActive === 'true' || isActive === true;
    if (password) data.password = await bcrypt.hash(password, 12);

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

export const deleteStaff = async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'Staff member deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── Order management ─────────────────────────────────────────────────────────
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20, search } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { guestName: { contains: search, mode: 'insensitive' } },
        { guestPhone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          orderItems: { include: { menuItem: { select: { name: true } } } },
          table: { select: { number: true } },
          waiter: { select: { name: true } },
          driver: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parsedPage - 1) * parsedLimit,
        take: parsedLimit,
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      orders,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit),
    });
  } catch (err) {
    next(err);
  }
};

// Admin verifies delivery booking fee payment
export const verifyPayment = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'WAITING_FOR_PAYMENT_VERIFICATION')
      return res.status(400).json({ message: 'Order is not waiting for verification' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: {
        paymentVerified: true,
        paymentVerifiedAt: new Date(),
        // Use CONFIRMED so the kitchen dashboard picks it up immediately
        status: 'CONFIRMED',
      },
    });

    // Notify kitchen
    const io = req.app.get('io');
    emitToRoom(io, 'kitchen', 'order:payment_verified', { order: updated });
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'CONFIRMED', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const rejectPayment = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'CANCELLED', specialNotes: reason || 'Payment rejected' },
    });

    const io = req.app.get('io');
    emitToRoom(io, `order:${updated.id}`, 'order:status_changed', { status: 'CANCELLED', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Assign driver to delivery order
export const assignDriver = async (req, res, next) => {
  try {
    const { driverId } = req.body;
    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { driverId },
    });

    const io = req.app.get('io');
    emitToRoom(io, `driver:${driverId}`, 'order:assigned', { order: updated, message: 'New delivery assigned to you' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// ─── Reports / dashboard stats ────────────────────────────────────────────────
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalOrders, todayOrders, totalSales, pendingPayments, totalCustomers, topItems, recentRatings] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['DELIVERED', 'COMPLETED'] } },
      }),
      prisma.order.count({ where: { status: 'WAITING_FOR_PAYMENT_VERIFICATION' } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.orderItem.groupBy({
        by: ['menuItemId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
      prisma.rating.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customer: { select: { name: true } } },
      }),
    ]);

    const topItemIds = topItems.map((t) => t.menuItemId);
    const topMenuItems = await prisma.menuItem.findMany({
      where: { id: { in: topItemIds } },
      select: { id: true, name: true },
    });

    const topItemsWithNames = topItems.map((t) => ({
      ...t,
      menuItem: topMenuItems.find((m) => m.id === t.menuItemId),
    }));

    res.json({
      totalOrders,
      todayOrders,
      totalSales: totalSales._sum.totalAmount || 0,
      pendingPayments,
      totalCustomers,
      topItems: topItemsWithNames,
      recentRatings,
    });
  } catch (err) {
    next(err);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const where = { status: { in: ['DELIVERED', 'COMPLETED'] } };
    if (from) where.createdAt = { ...where.createdAt, gte: new Date(from) };
    if (to) where.createdAt = { ...where.createdAt, lte: new Date(to) };

    const [orders, byType, byDay, topItemsRaw] = await Promise.all([
      prisma.order.aggregate({ _sum: { totalAmount: true, bookingFee: true }, _count: true, where }),
      prisma.order.groupBy({ by: ['type'], _count: true, _sum: { totalAmount: true }, where }),
      prisma.order.findMany({
        where,
        select: { createdAt: true, totalAmount: true, type: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.orderItem.groupBy({
        by: ['menuItemId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
        where: { order: where },
      }),
    ]);

    const topItemIds = topItemsRaw.map((t) => t.menuItemId);
    const topMenuItems = await prisma.menuItem.findMany({
      where: { id: { in: topItemIds } },
      select: { id: true, name: true },
    });
    const topItems = topItemsRaw.map((t) => ({
      ...t,
      menuItem: topMenuItems.find((m) => m.id === t.menuItemId),
    }));

    res.json({ summary: orders, byType, byDay, topItems });
  } catch (err) {
    next(err);
  }
};
