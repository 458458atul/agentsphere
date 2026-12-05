import { Router } from 'express';
import { createApproval, updateApproval, getPendingApprovals } from '../controllers/approval.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/', createApproval);
router.get('/pending', getPendingApprovals);
router.put('/:id', updateApproval);

export default router;