import { Router } from 'express';
import { chatWithAgent } from '../controllers/execution.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/chat', chatWithAgent); // <--- Ye line hona zaroori hai

export default router;