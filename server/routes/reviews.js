import { Router } from 'express';
import { listReviews, saveReview } from '../controllers/reviewController.js';
const router = Router();
router.get('/', listReviews);
router.post('/', saveReview);
export default router;