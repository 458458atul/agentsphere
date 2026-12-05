import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const promptSchema = z.object({ content: z.string().min(10) });

export const createPromptVersion = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { id: agentId } = req.params;
    const { content } = promptSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const agent = await prisma.agent.findFirst({ where: { id: String(agentId), tenantId } });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found or unauthorized' });
    }

    const lastVersion = await prisma.promptVersion.findFirst({
      where: { agentId: String(agentId) },
      orderBy: { version: 'desc' },
    });

    const newVersionNumber = lastVersion ? lastVersion.version + 1 : 1;

    const newPrompt = await prisma.$transaction(async (tx) => {
      await tx.promptVersion.updateMany({
        where: { agentId: String(agentId), isActive: true },
        data: { isActive: false },
      });

      return tx.promptVersion.create({
        data: { agentId: String(agentId), version: newVersionNumber, content, isActive: true },
      });
    });

    res.status(201).json({ message: 'Prompt version created', prompt: newPrompt });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPromptVersions = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { id: agentId } = req.params;
    const tenantId = String(req.user!.tenantId);

    const agent = await prisma.agent.findFirst({ where: { id: String(agentId), tenantId } });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found or unauthorized' });
    }

    const prompts = await prisma.promptVersion.findMany({
      where: { agentId: String(agentId) },
      orderBy: { version: 'desc' },
    });

    res.json({ prompts });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};