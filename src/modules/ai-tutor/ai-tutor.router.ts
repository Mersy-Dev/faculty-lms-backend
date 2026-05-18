import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  // Tutor
  getConversations,
  getConversationById,
  startConversation,
  sendMessage,
  deleteConversation,
  clearConversation,
  quickAsk,
  // Tools
  resumeReview,
  resumeImprove,     
  projectGenerator,
  skillGapAnalyzer,
} from './ai-tutor.controller';

const router = Router();

// All AI routes require a logged-in user
router.use(authenticate);

/* ══════════════════════════════════════════════════════════════
   AI TUTOR — conversational with history
══════════════════════════════════════════════════════════════ */

// POST   /api/ai/quick-ask              → stateless one-shot (must be before /:id)
router.post('/quick-ask',                quickAsk);

// GET    /api/ai/conversations           → list user's conversations
// POST   /api/ai/conversations           → start new conversation
router.get('/conversations',             getConversations);
router.post('/conversations',            startConversation);
router.post('/resume-improve', resumeImprove);

// GET    /api/ai/conversations/:id       → full conversation + messages
// DELETE /api/ai/conversations/:id       → delete conversation
// PATCH  /api/ai/conversations/:id/clear → reset messages, keep conversation
router.get('/conversations/:id',         getConversationById);
router.delete('/conversations/:id',      deleteConversation);
router.patch('/conversations/:id/clear', clearConversation);

// POST   /api/ai/conversations/:id/messages → send message, get AI reply
router.post('/conversations/:id/messages', sendMessage);

/* ══════════════════════════════════════════════════════════════
   AI TOOLS — structured one-shot endpoints
══════════════════════════════════════════════════════════════ */

// POST /api/ai/resume-review       → paste resume text, get scored feedback
router.post('/resume-review',      resumeReview);

// POST /api/ai/project-generator   → skills + level + interests → 3 project ideas
router.post('/project-generator',  projectGenerator);

// POST /api/ai/skill-gap           → current skills + target role → gap + roadmap
router.post('/skill-gap',          skillGapAnalyzer);

export default router;