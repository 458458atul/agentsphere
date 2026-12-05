import { Router } from 'express';
import { createKnowledgeSource, uploadDocument, getKnowledgeSources } from '../controllers/knowledge.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/', createKnowledgeSource);
router.get('/', getKnowledgeSources);
router.post('/:sourceId/upload', uploadDocument); // Simulation upload

export default router;