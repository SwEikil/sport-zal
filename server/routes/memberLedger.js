import { Router } from 'express';
import { listMemberLedger, upsertMemberPayment } from '../controllers/memberLedgerController.js';
const router = Router();
router.get('/', listMemberLedger);
router.post('/', upsertMemberPayment);
export default router;