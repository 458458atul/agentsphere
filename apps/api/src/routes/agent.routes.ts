import { Router } from 'express';
import { createAgent, getAgents, updateAgent } from '../controllers/agent.controller';
import { attachToolToAgent } from '../controllers/tool.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate); 

router.post('/', createAgent);
router.get('/', getAgents);
router.put('/:id', updateAgent);
router.post('/:agentId/tools/:toolId', attachToolToAgent);

export default router;