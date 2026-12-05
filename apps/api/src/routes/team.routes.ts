import { Router } from 'express';
import { getTeamMembers, addTeamMember } from '../controllers/team.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/', getTeamMembers);
router.post('/', addTeamMember);

export default router;