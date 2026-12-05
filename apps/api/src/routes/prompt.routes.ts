import { Router } from 'express';
import { createPromptVersion, getPromptVersions } from '../controllers/prompt.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true }); // Important: To get agentId from parent route

router.use(authenticate);

router.post('/', createPromptVersion);
router.get('/', getPromptVersions);

export default router;