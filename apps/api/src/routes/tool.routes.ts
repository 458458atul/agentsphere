import { Router } from 'express';
import { createTool, getTools, attachToolToAgent } from '../controllers/tool.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/', createTool);
router.get('/', getTools);

export default router;