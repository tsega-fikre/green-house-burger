import { prisma } from '../lib/prisma.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { menuItems: true } } },
    });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { menuItems: true } } },
    });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, sortOrder } = req.body;
    const image = req.file ? `/uploads/menu/${req.file.filename}` : null;

    const category = await prisma.category.create({
      data: { name, sortOrder: parseInt(sortOrder) || 0, image },
    });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name, sortOrder, isActive } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (sortOrder !== undefined) data.sortOrder = parseInt(sortOrder);
    if (isActive !== undefined) data.isActive = isActive === 'true' || isActive === true;
    if (req.file) data.image = `/uploads/menu/${req.file.filename}`;

    const category = await prisma.category.update({
      where: { id: req.params.id },
      data,
    });
    res.json(category);
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const count = await prisma.menuItem.count({ where: { categoryId: req.params.id } });
    if (count > 0)
      return res.status(400).json({ message: 'Cannot delete category with menu items' });

    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};
