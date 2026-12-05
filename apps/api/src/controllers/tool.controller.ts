import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const toolSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  schema: z.record(z.string(), z.any()),
  endpoint: z.string().url().optional(),
});

export const createTool = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { name, description, schema, endpoint } = toolSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);
    const jsonSchema = JSON.parse(JSON.stringify(schema));

    const tool = await prisma.tool.create({
      data: { tenantId, name, description, schema: jsonSchema, endpoint },
    });

    res.status(201).json({ message: 'Tool registered', tool });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTools = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenantId = String(req.user!.tenantId);
    const tools = await prisma.tool.findMany({ where: { tenantId } });
    res.json({ tools });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const attachToolToAgent = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { agentId, toolId } = req.params;
    const tenantId = String(req.user!.tenantId);

    const agent = await prisma.agent.findFirst({ where: { id: String(agentId), tenantId } });
    const tool = await prisma.tool.findFirst({ where: { id: String(toolId), tenantId } });

    if (!agent || !tool) {
      return res.status(404).json({ error: 'Agent or Tool not found, or unauthorized' });
    }

    const agentTool = await prisma.agentTool.create({
      data: { agentId: String(agentId), toolId: String(toolId) },
    });

    res.status(201).json({ message: 'Tool attached to agent', agentTool });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Tool is already attached to this agent' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};