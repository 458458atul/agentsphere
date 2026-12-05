import { Response } from 'express';
import { z } from 'zod';
import axios from 'axios';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const chatSchema = z.object({
  agentId: z.string().uuid(),
  prompt: z.string().min(1),
});

export const chatWithAgent = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { agentId, prompt } = chatSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    // 1. Verify Agent belongs to Tenant
    const agent = await prisma.agent.findFirst({ where: { id: String(agentId), tenantId } });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found or unauthorized' });
    }

    // 2. Create Execution Record
    const execution = await prisma.execution.create({
      data: {
        tenantId,
        agentId: String(agentId),
        status: 'RUNNING',
        input: { prompt },
      },
    });

    // 3. Call Python Model Gateway
    const gatewayUrl = process.env.MODEL_GATEWAY_URL || 'http://agentsphere-model-gateway-1:8002';
    
    let aiResponse;
    try {
      const response = await axios.post(`${gatewayUrl}/v1/chat`, {
        provider: 'gemini', 
        model: 'gemini-3.5-flash-lite',
        prompt: prompt,
      }, { timeout: 60000 }); 
      
      aiResponse = response.data;
    } catch (error: any) {
      // If Python service is down or times out
      await prisma.execution.update({
        where: { id: execution.id },
        data: { status: 'FAILED', output: { error: 'AI Gateway unreachable or timeout' } },
      });
      return res.status(502).json({ error: 'AI Gateway unreachable or timeout' });
    }

    // 4. AUTO-GENERATE APPROVAL (Yahan add kiya hai)
    await prisma.approvalEvent.create({
      data: {
        executionId: execution.id,
        status: 'PENDING',
        reason: 'Auto-generated approval for demo',
      },
    });

    // Execution ko PAUSED kar do
    await prisma.execution.update({
      where: { id: execution.id },
      data: { status: 'PAUSED' },
    });

    // 5. Save AI Response in Execution
    const finalExecution = await prisma.execution.update({
      where: { id: execution.id },
      data: {
        status: 'COMPLETED', // Note: Approval ke baad ise COMPLETED karenge
        output: { content: aiResponse.content, tokens: aiResponse.total_tokens },
      },
    });

    // 6. Record Usage (Token count)
    await prisma.usageRecord.create({
      data: {
        tenantId,
        tokensUsed: aiResponse.total_tokens,
        cost: aiResponse.total_tokens * 0.00002, 
      },
    });

    res.json({ 
      message: 'Agent executed successfully', 
      execution: finalExecution,
      aiResponse 
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};