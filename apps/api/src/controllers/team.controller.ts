import { Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const addMemberSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['AI_BUILDER', 'AUDITOR', 'WORKFLOW_OPERATOR']),
});

export const getTeamMembers = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenantId = String(req.user!.tenantId);
    const users = await prisma.user.findMany({
      where: { tenantId },
      select: { id: true, email: true, role: true, createdAt: true }
    });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const addTeamMember = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // Only OWNER can add members
    if (req.user!.role !== 'OWNER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners can add members' });
    }

    const { email, password, role } = addMemberSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { tenantId, email, passwordHash, role },
    });

    res.status(201).json({ message: 'Member added', user: { id: user.id, email: user.email, role: user.role } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};