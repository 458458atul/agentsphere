import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const agentSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

export const createAgent = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // ROLE CHECK: Sirf OWNER aur AI_BUILDER hi agent bana sakte hain
    if (req.user!.role !== 'OWNER' && req.user!.role !== 'AI_BUILDER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners and AI Builders can create agents' });
    }

    const { name, description } = agentSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const agent = await prisma.agent.create({
      data: { tenantId, name, description },
    });

    res.status(201).json({ message: 'Agent created', agent });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAgents = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenantId = String(req.user!.tenantId);
    const agents = await prisma.agent.findMany({
      where: { tenantId },
      include: { prompts: { where: { isActive: true }, take: 1 } },
    });
    res.json({ agents });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateAgent = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // ROLE CHECK: Sirf OWNER aur AI_BUILDER hi agent update kar sakte hain
    if (req.user!.role !== 'OWNER' && req.user!.role !== 'AI_BUILDER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners and AI Builders can update agents' });
    }

    const { id } = req.params;
    const { name, description } = agentSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const existingAgent = await prisma.agent.findFirst({
      where: { id: String(id), tenantId },
    });

    if (!existingAgent) {
      return res.status(404).json({ error: 'Agent not found or unauthorized' });
    }

    const agent = await prisma.agent.update({
      where: { id: String(id) },
      data: { name, description },
    });

    res.json({ message: 'Agent updated', agent });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};