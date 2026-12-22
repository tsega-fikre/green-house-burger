import { prisma } from '../lib/prisma.js';

export const getAllMenuItems = async (req, res, next) => {
  try {
    const { categoryId, available } = req.query;
    const where = {};
    if (categoryId) where.categoryId = categoryId;
    if (available !== undefined) where.isAvailable = available === 'true';

    const items = await prisma.menuItem.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { category: { sortOrder: 'asc' } },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
};

export const getMenuItemById = async (req, res, next) => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const { name, description, price, categoryId, isAvailable } = req.body;
    const image = req.file ? `/uploads/menu/${req.file.filename}` : null;

    const item = await prisma.menuItem.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        categoryId,
        isAvailable: isAvailable !== undefined ? isAvailable === 'true' : true,
        image,
      },
      include: { category: true },
    });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const { name, description, price, categoryId, isAvailable } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (categoryId !== undefined) data.categoryId = categoryId;
    if (isAvailable !== undefined) data.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (req.file) data.image = `/uploads/menu/${req.file.filename}`;

    const item = await prisma.menuItem.update({
      where: { id: req.params.id },
      data,
      include: { category: true },
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    await prisma.menuItem.delete({ where: { id: req.params.id } });
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    next(err);
  }
};

export const toggleAvailability = async (req, res, next) => {
  try {
    const item = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const updated = await prisma.menuItem.update({
      where: { id: req.params.id },
      data: { isAvailable: !item.isAvailable },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};
