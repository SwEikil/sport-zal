import 'dotenv/config';
import { connectDB, closeDB } from './db/pool.js';
const seedData = async () => {
  try {
    const { db } = await connectDB();
    const membersCollection = db.collection('members');
    const paymentsCollection = db.collection('payments');
    const reviewsCollection = db.collection('reviews');
    const members = [
      { customerId: '3001', firstName: 'Nora', lastName: 'Aas' },
      { customerId: '3012', firstName: 'Julian', lastName: 'Nilsen' },
      { customerId: '3055', firstName: 'Sara', lastName: 'Hauge' },
      { customerId: '3090', firstName: 'Markus', lastName: 'Solberg' },
      { customerId: '3122', firstName: 'Eira', lastName: 'Lie' },
    ];
    for (const member of members) {
      await membersCollection.updateOne(
        { customerId: member.customerId },
        {
          $set: {
            ...member,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );
    }
    console.log('✅ Seeded members');
    const payments = [
      { customerId: '3001', paidThrough: new Date('2026-02-01') },
      { customerId: '3012', paidThrough: new Date('2025-12-01') },
      { customerId: '3055', paidThrough: new Date('2025-08-01') },
      { customerId: '3090', paidThrough: new Date('2025-05-01') },
      { customerId: '3122', paidThrough: new Date('2026-04-01') },
    ];
    for (const payment of payments) {
      await paymentsCollection.updateOne(
        { customerId: payment.customerId },
        {
          $set: {
            ...payment,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );
    }
    console.log('✅ Seeded payments');
    const reviews = [
      {
        referenceCode: 'rvw-001',
        reviewDate: new Date('2025-01-05'),
        memberRef: '3001',
        trainerName: 'Nora Aas',
        reviewType: 'utstyr',
        priority: 'medium',
        status: 'in-progress',
        summary: 'Skifte av wire på nedtrekksmaskin i sone B.',
        actions: 'Bestilt reservedel, forventet levering 08.01. Markus følger opp montasje.',
        checklist: ['equipment'],
      },
      {
        referenceCode: 'rvw-002',
        reviewDate: new Date('2025-01-03'),
        memberRef: '3088',
        trainerName: 'Julian Nilsen',
        reviewType: 'kunde',
        priority: 'high',
        status: 'open',
        summary: 'Fallskade under HIIT-økt. Ingen brudd, men krever avviksrapport.',
        actions:
          'Hente videologg, kontakte medlem for oppfølging og sende rapport til HMS-ansvarlig.',
        checklist: ['incident'],
      },
      {
        referenceCode: 'rvw-003',
        reviewDate: new Date('2024-12-28'),
        memberRef: 'Felles',
        trainerName: 'Sara Hauge',
        reviewType: 'renhold',
        priority: 'low',
        status: 'closed',
        summary: 'Årssluttvask av garderober fullført.',
        actions: 'Ekstra inspeksjon godkjent av drift 29.12.',
        checklist: ['cleanliness'],
      },
    ];
    for (const review of reviews) {
      await reviewsCollection.updateOne(
        { referenceCode: review.referenceCode },
        {
          $set: {
            ...review,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );
    }
    console.log('✅ Seeded reviews');
    console.log('🎉 All seed data inserted successfully!');
  } catch (error) {
    console.error('❌ Seed error:', error);
    throw error;
  } finally {
    await closeDB();
  }
};
seedData()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });