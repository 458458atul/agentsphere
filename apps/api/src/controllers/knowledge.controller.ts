import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthRequest } from '../middlewares/auth.middleware';

const sourceSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['PDF', 'TXT', 'URL']),
});

export const createKnowledgeSource = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // ROLE CHECK: Sirf OWNER aur AI_BUILDER hi knowledge source bana sakte hain
    if (req.user!.role !== 'OWNER' && req.user!.role !== 'AI_BUILDER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners and AI Builders can create knowledge sources' });
    }

    const { name, type } = sourceSchema.parse(req.body);
    const tenantId = String(req.user!.tenantId);

    const source = await prisma.knowledgeSource.create({
      data: { tenantId, name, type, status: 'PENDING' },
    });

    res.status(201).json({ message: 'Knowledge source created', source });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: (error as any).errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const uploadDocument = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    // ROLE CHECK: Sirf OWNER aur AI_BUILDER hi document upload kar sakte hain
    if (req.user!.role !== 'OWNER' && req.user!.role !== 'AI_BUILDER') {
      return res.status(403).json({ error: 'Forbidden: Only Owners and AI Builders can upload documents' });
    }

    const { sourceId } = req.params;
    const tenantId = String(req.user!.tenantId);

    const source = await prisma.knowledgeSource.findFirst({ where: { id: String(sourceId), tenantId } });
    if (!source) {
      return res.status(404).json({ error: 'Knowledge source not found or unauthorized' });
    }

    const extractedText = "This is a simulated extracted text from a document. It contains important information about the company policies. Please read carefully.";
    
    const document = await prisma.document.create({
      data: { sourceId: String(sourceId), content: extractedText },
    });

    const chunks = extractedText.match(/[^.!?]+[.!?]+/g) || [extractedText];
    
    for (const chunkContent of chunks) {
      await prisma.documentChunk.create({
        data: { documentId: String(document.id), content: chunkContent.trim() },
      });
    }

    await prisma.knowledgeSource.update({
      where: { id: String(sourceId) },
      data: { status: 'READY' },
    });

    res.status(201).json({ message: 'Document uploaded and processed successfully', document, chunksCount: chunks.length });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getKnowledgeSources = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenantId = String(req.user!.tenantId);
    const sources = await prisma.knowledgeSource.findMany({ 
      where: { tenantId },
      include: { documents: true }
    });
    res.json({ sources });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};