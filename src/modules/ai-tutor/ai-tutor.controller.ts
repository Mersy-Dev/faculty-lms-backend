import { Request, Response } from 'express';
import { AiService } from './ai-tutor.service';
import {
  StartConversationSchema,
  SendMessageSchema,
  GetConversationsQuerySchema,
  ResumeReviewSchema,
  ResumeImproveSchema,
  ProjectGeneratorSchema,
  SkillGapSchema,
} from './ai-tutor.schema';

const aiService = new AiService();

/* ══════════════════════════════════════════════════════════════
   AI TUTOR — conversational endpoints
══════════════════════════════════════════════════════════════ */

// GET /api/ai/conversations
export const getConversations = async (req: Request, res: Response) => {
  try {
    const query  = GetConversationsQuerySchema.parse(req.query);
    const result = await aiService.getConversations(req.user!.userId, query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/ai/conversations/:id
export const getConversationById = async (req: Request, res: Response) => {
  try {
    const result = await aiService.getConversationById(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// POST /api/ai/conversations
// Start a new conversation and get first AI reply
export const startConversation = async (req: Request, res: Response) => {
  try {
    const dto    = StartConversationSchema.parse(req.body);
    const result = await aiService.startConversation(dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/ai/conversations/:id/messages
// Continue an existing conversation
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const dto    = SendMessageSchema.parse(req.body);
    const result = await aiService.sendMessage(req.params.id as string, dto, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// DELETE /api/ai/conversations/:id
export const deleteConversation = async (req: Request, res: Response) => {
  try {
    const result = await aiService.deleteConversation(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// PATCH /api/ai/conversations/:id/clear
export const clearConversation = async (req: Request, res: Response) => {
  try {
    const result = await aiService.clearMessages(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// POST /api/ai/quick-ask
// Stateless one-shot question — no DB, used for inline hints
export const quickAsk = async (req: Request, res: Response) => {
  try {
    const { question, context } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ success: false, message: 'question is required' });
    }
    const result = await aiService.quickAsk(question, context);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

/* ══════════════════════════════════════════════════════════════
   AI TOOLS — structured one-shot endpoints
══════════════════════════════════════════════════════════════ */

// POST /api/ai/resume-review
export const resumeReview = async (req: Request, res: Response) => {
  try {
    const dto    = ResumeReviewSchema.parse(req.body);
    const result = await aiService.reviewResume(dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/ai/resume-improve
export const resumeImprove = async (req: Request, res: Response) => {
  try {
    const dto    = ResumeImproveSchema.parse(req.body);
    const result = await aiService.improveResume(dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/ai/project-generator
export const projectGenerator = async (req: Request, res: Response) => {
  try {
    const dto    = ProjectGeneratorSchema.parse(req.body);
    const result = await aiService.generateProjects(dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/ai/skill-gap
export const skillGapAnalyzer = async (req: Request, res: Response) => {
  try {
    const dto    = SkillGapSchema.parse(req.body);
    const result = await aiService.analyzeSkillGap(dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};