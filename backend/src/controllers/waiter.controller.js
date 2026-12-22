import { prisma } from '../lib/prisma.js';
import { emitToRoom } from '../socket/socket.js';

// Get waiter's assigned tables
export const getMyTables = async (req, res, next) => {
  try {
    const tables = await prisma.table.findMany({
      where: { waiterId: req.user.id },
      include: {
        orders: {
          where: { status: { in: ['PENDING', 'ACCEPTED', 'CONFIRMED', 'PREPARING', 'READY'] } },
          include: { orderItems: { include: { menuItem: { select: { name: true, price: true } } } } },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { number: 'asc' },
    });
    res.json(tables);
  } catch (err) {
    next(err);
  }
};

// Get pending orders for waiter
export const getMyOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = { waiterId: req.user.id };
    if (status) where.status = status;
    else where.status = { in: ['PENDING', 'ACCEPTED', 'CONFIRMED', 'PREPARING', 'READY'] };

    const orders = await prisma.order.findMany({
      where,
      include: {
        orderItems: { include: { menuItem: true } },
        table: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// Waiter accepts the order (goes to customer)
export const acceptOrder = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.waiterId !== req.user.id) return res.status(403).json({ message: 'Not your order' });
    if (order.status !== 'PENDING') return res.status(400).json({ message: 'Order is not pending' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'ACCEPTED' },
      include: { orderItems: { include: { menuItem: true } }, table: true },
    });

    const io = req.app.get('io');
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'ACCEPTED', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Waiter confirms order after talking to customer, sends to kitchen
export const confirmAndSendToKitchen = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.waiterId !== req.user.id) return res.status(403).json({ message: 'Not your order' });
    if (order.status !== 'ACCEPTED') return res.status(400).json({ message: 'Order must be accepted first' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'CONFIRMED' },
      include: { orderItems: { include: { menuItem: true } }, table: true },
    });

    const io = req.app.get('io');
    // Notify kitchen
    emitToRoom(io, 'kitchen', 'order:new_kitchen_order', { order: updated, message: `New order from Table ${updated.table?.number}` });
    // Notify customer
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'CONFIRMED', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Waiter marks order as served
export const markServed = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.waiterId !== req.user.id) return res.status(403).json({ message: 'Not your order' });
    if (order.status !== 'READY') return res.status(400).json({ message: 'Order is not ready yet' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'DELIVERED' }, // served at table
      include: { orderItems: { include: { menuItem: true } }, table: true },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Waiter completes (payment collected)
export const completeOrder = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.orderId } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.waiterId !== req.user.id) return res.status(403).json({ message: 'Not your order' });

    const updated = await prisma.order.update({
      where: { id: req.params.orderId },
      data: { status: 'COMPLETED' },
    });

    // Free up table if no more active orders
    if (order.tableId) {
      const activeOrders = await prisma.order.count({
        where: { tableId: order.tableId, status: { in: ['PENDING','ACCEPTED','CONFIRMED','PREPARING','READY','DELIVERED'] } },
      });
      if (activeOrders === 0) {
        await prisma.table.update({ where: { id: order.tableId }, data: { status: 'AVAILABLE' } });
      }
    }

    const io = req.app.get('io');
    emitToRoom(io, `order:${order.id}`, 'order:status_changed', { status: 'COMPLETED', order: updated });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// Customer calls waiter from table
export const callWaiter = async (req, res, next) => {
  try {
    const { qrToken, tableCode, reason } = req.body;

    // Find table by QR token or table code
    let table = null;
    if (qrToken) {
      table = await prisma.table.findUnique({
        where: { qrToken },
        include: { waiter: { select: { id: true, name: true } } },
      });
    } else if (tableCode) {
      table = await prisma.table.findUnique({
        where: { tableCode: tableCode.toUpperCase() },
        include: { waiter: { select: { id: true, name: true } } },
      });
    }

    if (!table) return res.status(404).json({ message: 'Table not found' });
    if (!table.waiterId) return res.status(400).json({ message: 'No waiter assigned to this table' });

    const io = req.app.get('io');
    emitToRoom(io, `waiter:${table.waiterId}`, 'waiter:called', {
      tableNumber: table.number,
      tableId: table.id,
      reason: reason || 'General assistance',
      calledAt: new Date().toISOString(),
    });

    res.json({ message: 'Waiter notified' });
  } catch (err) {
    next(err);
  }
};

// Waiter manually frees a table (e.g. customer forgot to complete order)
export const freeTable = async (req, res, next) => {
  try {
    const { tableId } = req.params;

    // Verify table is assigned to this waiter
    const table = await prisma.table.findUnique({ where: { id: tableId } });
    if (!table) return res.status(404).json({ message: 'Table not found' });
    if (table.waiterId !== req.user.id) return res.status(403).json({ message: 'Not your table' });

    // Cancel any lingering active orders on this table
    await prisma.order.updateMany({
      where: {
        tableId,
        status: { in: ['PENDING', 'ACCEPTED', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'] },
      },
      data: { status: 'COMPLETED' },
    });

    // Mark table as available
    const updated = await prisma.table.update({
      where: { id: tableId },
      data: { status: 'AVAILABLE' },
    });

    res.json({ message: 'Table freed successfully', table: updated });
  } catch (err) {
    next(err);
  }
};
