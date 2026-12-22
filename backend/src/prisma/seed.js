import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();
const prisma = new PrismaClient();
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

async function main() {
  console.log('🌱 Seeding database...');

  // Admin
  const adminPass = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@greenhouse.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@greenhouse.com', password: adminPass, role: 'ADMIN' },
  });

  // Waiter
  const waiterPass = await bcrypt.hash('waiter123', 12);
  const waiter = await prisma.user.upsert({
    where: { email: 'waiter@greenhouse.com' },
    update: {},
    create: { name: 'Biniam', email: 'waiter@greenhouse.com', phone: '0911111111', password: waiterPass, role: 'WAITER' },
  });

  // Kitchen
  const kitchenPass = await bcrypt.hash('kitchen123', 12);
  await prisma.user.upsert({
    where: { email: 'kitchen@greenhouse.com' },
    update: {},
    create: { name: 'Kitchen Staff', email: 'kitchen@greenhouse.com', password: kitchenPass, role: 'KITCHEN' },
  });

  // Driver
  const driverPass = await bcrypt.hash('driver123', 12);
  await prisma.user.upsert({
    where: { email: 'driver@greenhouse.com' },
    update: {},
    create: { name: 'Dawit Driver', email: 'driver@greenhouse.com', phone: '0922222222', password: driverPass, role: 'DRIVER' },
  });

  // Categories
  const categories = [
    { name: 'Burgers', sortOrder: 1 },
    { name: 'Pizza', sortOrder: 2 },
    { name: 'Fries', sortOrder: 3 },
    { name: 'Drinks', sortOrder: 4 },
    { name: 'Desserts', sortOrder: 5 },
  ];

  const createdCategories = {};
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    createdCategories[cat.name] = c.id;
  }

  // Menu items
  const menuItems = [
    { name: 'Green House Burger', description: 'Signature double patty burger with fresh greens', price: 580, categoryId: createdCategories['Burgers'] },
    { name: 'Double Cheese Burger', description: 'Double patty loaded with melted cheese', price: 620, categoryId: createdCategories['Burgers'] },
    { name: 'Falafel Burger', description: 'Crispy falafel with tahini sauce', price: 420, categoryId: createdCategories['Burgers'] },
    { name: 'Chicken Burger', description: 'Grilled chicken with special house sauce', price: 550, categoryId: createdCategories['Burgers'] },
    { name: 'Veggie Burger', description: 'Plant-based patty with fresh vegetables', price: 480, categoryId: createdCategories['Burgers'] },
    { name: 'Chicken Pizza', description: 'Thin crust pizza with grilled chicken', price: 750, categoryId: createdCategories['Pizza'] },
    { name: 'French Fries', description: 'Crispy golden fries with dipping sauce', price: 200, categoryId: createdCategories['Fries'] },
    { name: 'Onion Rings', description: 'Crispy battered onion rings', price: 180, categoryId: createdCategories['Fries'] },
    { name: 'Coca Cola', description: 'Ice cold Coca Cola 500ml', price: 100, categoryId: createdCategories['Drinks'] },
  ];

  for (const item of menuItems) {
    const existing = await prisma.menuItem.findFirst({ where: { name: item.name } });
    if (!existing) await prisma.menuItem.create({ data: item });
  }

  // Tables with QR codes
  for (let i = 1; i <= 10; i++) {
    const qrToken = uuidv4();
    const qrUrl = `${CLIENT_URL}/table/${qrToken}`;
    const qrCode = await QRCode.toDataURL(qrUrl);
    await prisma.table.upsert({
      where: { number: i },
      update: {},
      create: {
        number: i,
        capacity: 4,
        qrToken,
        qrCode,
        waiterId: i <= 5 ? waiter.id : null, // Assign waiter to tables 1-5
      },
    });
  }

  // Restaurant settings
  const existingSettings = await prisma.restaurantSettings.findFirst();
  if (!existingSettings) {
    await prisma.restaurantSettings.create({
      data: {
        name: 'Green House Burger',
        phone: '+251 911 123 456',
        address: 'Bole Road, Addis Ababa',
        deliveryFee: 50,
        bookingFeeType: 'fixed',
        bookingFeeValue: 100,
        mobileMoneyNumber: '0911234567',
      },
    });
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Login credentials:');
  console.log('  Admin:   admin@greenhouse.com / admin123');
  console.log('  Waiter:  waiter@greenhouse.com / waiter123');
  console.log('  Kitchen: kitchen@greenhouse.com / kitchen123');
  console.log('  Driver:  driver@greenhouse.com / driver123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
