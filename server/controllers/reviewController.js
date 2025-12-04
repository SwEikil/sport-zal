import { getDB } from '../db/pool.js';
const normalizeChecklist = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  return [String(value)];
};
export const listReviews = async (_req, res, next) => {
  try {
    const db = await getDB();
    const reviewsCollection = db.collection('reviews');
    const reviews = await reviewsCollection
      .find({})
      .sort({ reviewDate: -1, createdAt: -1 })
      .toArray();
    const mapped = reviews.map((review) => ({
      referenceCode: review.referenceCode,
      reviewDate: review.reviewDate ? new Date(review.reviewDate).toISOString().split('T')[0] : null,
      memberRef: review.memberRef,
      trainerName: review.trainerName,
      reviewType: review.reviewType,
      priority: review.priority,
      status: review.status,
      summary: review.summary,
      actions: review.actions,
      checklist: Array.isArray(review.checklist) ? review.checklist : [],
      createdAt: review.createdAt ? new Date(review.createdAt).toISOString() : null,
      updatedAt: review.updatedAt ? new Date(review.updatedAt).toISOString() : null,
    }));
    res.json(mapped);
  } catch (error) {
    next(error);
  }
};
export const saveReview = async (req, res, next) => {
  try {
    const {
      reviewDate,
      memberRef,
      trainerName,
      reviewType,
      priority = 'medium',
      status = 'open',
      summary,
      actions,
      referenceCode,
    } = req.body ?? {};
    const checklist = normalizeChecklist(req.body?.checklist);
    if (!memberRef || !trainerName || !reviewType || !summary || !reviewDate) {
      return res.status(400).json({ message: 'Manglende obligatoriske felter i gjennomgangen.' });
    }
    const normalizedReference = (referenceCode || memberRef).trim();
    const reviewDateObj = new Date(reviewDate);
    const db = await getDB();
    const reviewsCollection = db.collection('reviews');
    await reviewsCollection.updateOne(
      { referenceCode: normalizedReference },
      {
        $set: {
          referenceCode: normalizedReference,
          reviewDate: reviewDateObj,
          memberRef: memberRef.trim(),
          trainerName: trainerName.trim(),
          reviewType,
          priority,
          status,
          summary: summary.trim(),
          actions: actions?.trim() ?? '',
          checklist,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
    res.status(201).json({ message: 'Gjennomgang lagret.' });
  } catch (error) {
    next(error);
  }
};