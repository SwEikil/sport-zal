import { getDB } from '../db/pool.js';
const ensureMonthDate = (value) => {
  if (!value) return null;
  if (/^\d{4}-\d{2}$/.test(value)) {
    return `${value}-01`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return null;
};
export const listMemberLedger = async (_req, res, next) => {
  try {
    const db = await getDB();
    const membersCollection = db.collection('members');
    const paymentsCollection = db.collection('payments');
    const members = await membersCollection.find({}).toArray();
    const payments = await paymentsCollection.find({}).toArray();
    const paymentMap = new Map();
    payments.forEach((p) => {
      const existing = paymentMap.get(p.customerId);
      if (!existing || new Date(p.paidThrough) > new Date(existing.paidThrough)) {
        paymentMap.set(p.customerId, p);
      }
    });
    const mapped = members.map((member) => {
      const payment = paymentMap.get(member.customerId);
      return {
        customerId: member.customerId,
        firstName: member.firstName,
        lastName: member.lastName,
        paidThrough: payment?.paidThrough
          ? new Date(payment.paidThrough).toISOString().split('T')[0]
          : null,
      };
    });
    mapped.sort((a, b) => a.customerId.localeCompare(b.customerId));
    res.json(mapped);
  } catch (error) {
    next(error);
  }
};
export const upsertMemberPayment = async (req, res, next) => {
  try {
    const { customerId, firstName, lastName, paidThrough } = req.body ?? {};
    if (!customerId || !firstName || !lastName || !paidThrough) {
      return res.status(400).json({ message: 'Alle felter er påkrevde.' });
    }
    const normalizedCustomerId = String(customerId).trim();
    const normalizedPaidThrough = ensureMonthDate(String(paidThrough).trim());
    if (!/^\d{3,}$/.test(normalizedCustomerId)) {
      return res.status(400).json({ message: 'Kundenummer må bestå av minst tre sifre.' });
    }
    if (!normalizedPaidThrough) {
      return res.status(400).json({ message: 'Betalt til og med må være på formatet ÅÅÅÅ-MM.' });
    }
    const db = await getDB();
    const membersCollection = db.collection('members');
    const paymentsCollection = db.collection('payments');
    const paidThroughDate = new Date(normalizedPaidThrough);
    await membersCollection.updateOne(
      { customerId: normalizedCustomerId },
      {
        $set: {
          customerId: normalizedCustomerId,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
    await paymentsCollection.updateOne(
      { customerId: normalizedCustomerId },
      {
        $set: {
          customerId: normalizedCustomerId,
          paidThrough: paidThroughDate,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
    res.status(201).json({ message: 'Betaling registrert.' });
  } catch (error) {
    next(error);
  }
};