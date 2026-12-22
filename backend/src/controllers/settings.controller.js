import { prisma } from '../lib/prisma.js';

export const getSettings = async (req, res, next) => {
  try {
    let settings = await prisma.restaurantSettings.findFirst();
    if (!settings) {
      settings = await prisma.restaurantSettings.create({ data: {} });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const {
      name, phone, address, deliveryFee, bookingFeeType,
      bookingFeeValue, mobileMoneyNumber, bankAccount, bankName,
    } = req.body;

    let settings = await prisma.restaurantSettings.findFirst();
    const data = {};
    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (address !== undefined) data.address = address;
    if (deliveryFee !== undefined) data.deliveryFee = parseFloat(deliveryFee);
    if (bookingFeeType !== undefined) data.bookingFeeType = bookingFeeType;
    if (bookingFeeValue !== undefined) data.bookingFeeValue = parseFloat(bookingFeeValue);
    if (mobileMoneyNumber !== undefined) data.mobileMoneyNumber = mobileMoneyNumber;
    if (bankAccount !== undefined) data.bankAccount = bankAccount;
    if (bankName !== undefined) data.bankName = bankName;
    if (req.file) data.logo = `/uploads/logo/${req.file.filename}`;

    if (settings) {
      settings = await prisma.restaurantSettings.update({ where: { id: settings.id }, data });
    } else {
      settings = await prisma.restaurantSettings.create({ data });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
};
