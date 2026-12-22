import { prisma } from '../lib/prisma.js';

export const submitRating = async (req, res, next) => {
  try {
    const { orderId, foodRating, waiterRating, deliveryRating, restRating, review, isAnonymous } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { rating: true },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.rating) return res.status(400).json({ message: 'Already rated' });
    if (!['DELIVERED', 'COMPLETED'].includes(order.status))
      return res.status(400).json({ message: 'Order must be delivered to rate' });

    // Determine the customer: logged-in user or the guest who placed the order
    const customerId = req.user?.id || order.customerId;
    if (!customerId) return res.status(400).json({ message: 'Cannot identify customer' });

    // If a logged-in user is rating, make sure they own this order
    if (req.user && order.customerId && req.user.id !== order.customerId) {
      return res.status(403).json({ message: 'You can only rate your own orders' });
    }

    const rating = await prisma.rating.create({
      data: {
        orderId,
        customerId,
        waiterId: order.waiterId || null,
        foodRating: parseInt(foodRating),
        waiterRating: waiterRating ? parseInt(waiterRating) : null,
        deliveryRating: deliveryRating ? parseInt(deliveryRating) : null,
        restRating: parseInt(restRating),
        review: review || null,
        isAnonymous: isAnonymous === true || isAnonymous === 'true',
      },
    });
    res.status(201).json(rating);
  } catch (err) {
    next(err);
  }
};

export const getRatings = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const [ratings, total] = await Promise.all([
      prisma.rating.findMany({
        include: {
          customer: { select: { name: true } },
          waiter: { select: { name: true } },
          order: { select: { orderNumber: true, type: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.rating.count(),
    ]);

    const averages = await prisma.rating.aggregate({
      _avg: { foodRating: true, waiterRating: true, restRating: true },
    });

    res.json({ ratings, total, averages: averages._avg });
  } catch (err) {
    next(err);
  }
};
