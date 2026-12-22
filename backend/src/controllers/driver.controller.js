import { prisma } from '../lib/prisma.js';
import { emitToRoom } from '../socket/socket.js';

export const getMyDeliveries = async (req, res, next) => {
  try {
    const { status } = req.query;
    // Only show orders explicitly assigned to this driver
    const where = {
      driverId: req.user.id,
      type: 'DELIVERY',
    };
    if (status) {
      where.status = status;
    } else {
      where.status = { in: ['ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'] };
    }

    const orders = await prisma.order.findMany({
      where,
      include: { orderItems: { include: { menuItem: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

export const startDelivery = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.driverId !== req.user.id) return res.status(403).json({ message: 'Not your delivery' });
    if (order.status !== 'READY') return res.status(400).json({ message: 'Order not ready for pickup' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'OUT_FOR_DELIVERY' },
    });

    const io = req.app.get('io');
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'OUT_FOR_DELIVERY', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Driver submits live delivery photo and marks as delivered
export const markDelivered = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Delivery photo is required' });

    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.driverId !== req.user.id) return res.status(403).json({ message: 'Not your delivery' });
    if (order.status !== 'OUT_FOR_DELIVERY') return res.status(400).json({ message: 'Order is not out for delivery' });

    const deliveryPhoto = `/uploads/delivery/${req.file.filename}`;

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: {
        status: 'DELIVERED',
        deliveryPhoto,
      },
    });

    const io = req.app.get('io');
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'DELIVERED', order: updated });
    emitToRoom(io, 'admin', 'order:delivered', { order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const getDeliveryHistory = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { driverId: req.user.id, status: { in: ['DELIVERED', 'COMPLETED'] } },
      include: { orderItems: { include: { menuItem: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};
