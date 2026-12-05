import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const approveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reason: z.string().optional(),
});

export const createApproval = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { executionId } = req.body;
    const tenantId = String(req.user!.tenantId);

    const execution = await prisma.execution.findFirst({ where: { id: String(executionId), tenantId } });
    if (!execution) {
      return res.status(404).json({ error: 'Execution not found or unauthorized' });
    }

    const approval = await prisma.approvalEvent.create({
      data: { executionId: String(executionId), status: 'PENDING' },
    });

    await prisma.execution.update({
      where: { id: String(executionId) },
      data: { status: 'PAUSED' },
    });

    res.status(201).json({ message: 'Approval request created', approval });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateApproval = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // ROLE CHECK: Sirf OWNER approve/reject kar sakta hai
    if (req.user!.role !== 'OWNER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners can approve or reject' });
    }

    const { id } = req.params; 
    const { status, reason } = approveSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const approval = await prisma.approvalEvent.findFirst({
      where: { id: String(id) },
    });

    if (!approval) {
      return res.status(404).json({ error: 'Approval request not found' });
    }

    const updatedApproval = await prisma.approvalEvent.update({
      where: { id: String(id) },
      data: { status, reason },
    });

    if (status === 'APPROVED') {
      await prisma.execution.update({
        where: { id: String(approval.executionId) },
        data: { status: 'COMPLETED' },
      });
    } else if (status === 'REJECTED') {
      await prisma.execution.update({
        where: { id: String(approval.executionId) },
        data: { status: 'FAILED' },
      });
    }

    res.json({ message: 'Approval processed', approval: updatedApproval });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPendingApprovals = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenantId = String(req.user!.tenantId);
    const approvals = await prisma.approvalEvent.findMany({
      where: { status: 'PENDING', execution: { tenantId } },
      include: { execution: true },
    });
    res.json({ approvals });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};