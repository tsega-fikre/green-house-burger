import { prisma } from '../lib/prisma.js';
import { emitToRoom } from '../socket/socket.js';

export const getKitchenOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: { in: ['CONFIRMED', 'PREPARING', 'READY'] } },
      include: {
        orderItems: { include: { menuItem: { select: { name: true } } } },
        table: { select: { number: true } },
        waiter: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

export const startPreparing = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'CONFIRMED') return res.status(400).json({ message: 'Order not confirmed yet' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'PREPARING' },
      include: { orderItems: { include: { menuItem: true } }, table: true },
    });

    const io = req.app.get('io');
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'PREPARING', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const markReady = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: { table: true },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'PREPARING') return res.status(400).json({ message: 'Order is not being prepared' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'READY' },
      include: { orderItems: { include: { menuItem: true } }, table: true },
    });

    const io = req.app.get('io');

    // Notify waiter (for dine-in) or driver pool (for delivery)
    if (order.type === 'DINE_IN' && order.waiterId) {
      emitToRoom(io, `waiter:${order.waiterId}`, 'order:food_ready', {
        order: updated,
        message: `Food is ready for Table ${order.table?.number}`,
      });
    } else if (order.type === 'DELIVERY') {
      emitToRoom(io, 'admin', 'order:ready_for_pickup', { order: updated });
    }

    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'READY', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};
