import Groq from "groq-sdk";
import { Types } from "mongoose";
import { Conversation, IMessage } from "../../models/Conversation.model";
import {
  StartConversationDto,
  SendMessageDto,
  GetConversationsQueryDto,
  ResumeReviewDto,
  ProjectGeneratorDto,
  SkillGapDto,
  ResumeImproveDto,
} from "./ai-tutor.schema";

// ── Groq client ───────────────────────────────────────────────
// Free tier — no credit card needed.
// To switch to OpenAI later: replace groq.chat.completions with
// openai.chat.completions — the API shape is identical.
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Free models — swap anytime:
// 'llama-3.1-8b-instant'    → fastest, great for chat
// 'llama3-70b-8192'         → smarter, good for complex tasks
// 'mixtral-8x7b-32768'      → best for code & structured JSON
const CHAT_MODEL = process.env.GROQ_CHAT_MODEL ?? "llama-3.1-8b-instant";
// NEW — current recommended replacement
const STRUCT_MODEL = process.env.GROQ_STRUCT_MODEL ?? "llama-3.3-70b-versatile";
/* ══════════════════════════════════════════════════════════════
   PRIVATE HELPERS
══════════════════════════════════════════════════════════════ */

// ── Call Groq with a full message array ───────────────────────
async function callGroq(
  systemPrompt: string,
  history: Groq.Chat.ChatCompletionMessageParam[],
  model = CHAT_MODEL,
  maxTokens = 1500,
): Promise<string> {
  const completion = await groq.chat.completions.create({
    model,
    messages: [{ role: "system", content: systemPrompt }, ...history],
    temperature: 0.7,
    max_tokens: maxTokens,
    stream: false,
  });
  return completion.choices[0]?.message?.content ?? "No response generated.";
}

// ── Safely parse JSON from AI response ───────────────────────
// AI sometimes wraps JSON in markdown — this strips that.
function safeParseJson<T>(raw: string): T | { raw: string } {
  try {
    const cleaned = raw
      .replace(/```json\n?/gi, "")
      .replace(/```\n?/g, "")
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return { raw };
  }
}

// ── Auto-title from first user message ───────────────────────
function generateTitle(message: string): string {
  const cleaned = message.replace(/\n/g, " ").trim();
  return cleaned.length > 60 ? `${cleaned.slice(0, 57)}…` : cleaned;
}

// ── System prompts per tutor mode ────────────────────────────
function buildTutorSystemPrompt(
  mode: StartConversationDto["mode"],
  context?: string,
): string {
  const base = `You are HyveTutor, an expert AI learning assistant inside HyveFaculty — 
an IT-focused Learning Management System. You help students and faculty with 
programming, networking, databases, cybersecurity, AI/ML, web development, 
and software engineering. Be clear, concise, and encouraging. 
Format code in markdown code blocks. If you don't know something, say so.`;

  const ctx = context ? `\n\nCourse/Topic context:\n${context}` : "";

  const modes: Record<string, string> = {
    tutor: `${base}${ctx}
    
Role: Patient, knowledgeable tutor. Break down complex concepts step by step. 
Use real-world IT examples. Ask follow-up questions to check understanding.`,

    quiz: `${base}${ctx}

Role: Quiz master. Ask one question at a time. Tell the student if they're right 
and explain why. Track score in responses (e.g. "Score: 3/5"). 
Mix MCQ, true/false, fill-in-the-blank, and short answer questions.`,

    debug: `${base}${ctx}

Role: Code debugger. When given code:
1. Identify the bug(s) clearly
2. Explain WHY it's a bug
3. Provide the corrected code
4. Suggest best practices to prevent similar issues
Support: Python, JavaScript, TypeScript, Java, C++, SQL, HTML/CSS, and more.`,

    summarize: `${base}${ctx}

Role: Summarizer. When given text or a topic:
1. Provide a concise bullet-point summary
2. Highlight the 3-5 most important concepts
3. Define key terms briefly
4. Suggest what to study next`,

    explain: `${base}${ctx}

Role: Concept explainer. For any concept:
1. Give a simple one-line definition
2. Use an analogy or real-world example
3. Show a code example if relevant
4. List common use cases
5. Mention related concepts to explore`,
  };

  return modes[mode] ?? modes.tutor;
}

/* ══════════════════════════════════════════════════════════════
   AI SERVICE CLASS
══════════════════════════════════════════════════════════════ */
export class AiService {
  /* ─────────────────────────────────────────────────────────
     SECTION 1: AI TUTOR — conversational with history
  ───────────────────────────────────────────────────────── */

  async getConversations(userId: string, query: GetConversationsQueryDto) {
    const filter: Record<string, any> = { userId: new Types.ObjectId(userId) };
    if (query.courseId) filter.courseId = new Types.ObjectId(query.courseId);
    if (query.mode) filter.mode = query.mode;

    const skip = (query.page - 1) * query.limit;
    const total = await Conversation.countDocuments(filter);
    const conversations = await Conversation.find(filter)
      .select("title mode courseId createdAt updatedAt")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      conversations,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async getConversationById(id: string, userId: string) {
    const conversation = await Conversation.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    }).lean();
    if (!conversation) throw new Error("Conversation not found");
    return conversation;
  }

  async startConversation(dto: StartConversationDto, userId: string) {
    const systemPrompt = buildTutorSystemPrompt(dto.mode, dto.context);

    const userMessage: IMessage = {
      role: "user",
      content: dto.message,
      createdAt: new Date(),
    };

    const aiReply = await callGroq(systemPrompt, [
      { role: "user", content: dto.message },
    ]);

    const assistantMessage: IMessage = {
      role: "assistant",
      content: aiReply,
      createdAt: new Date(),
    };

    const conversation = await Conversation.create({
      userId: new Types.ObjectId(userId),
      courseId: dto.courseId ? new Types.ObjectId(dto.courseId) : undefined,
      title: generateTitle(dto.message),
      mode: dto.mode,
      messages: [userMessage, assistantMessage],
    });

    return conversation;
  }

  async sendMessage(
    conversationId: string,
    dto: SendMessageDto,
    userId: string,
  ) {
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: new Types.ObjectId(userId),
    });
    if (!conversation) throw new Error("Conversation not found");

    // Keep last 20 messages for context — avoids token overflow on free tier
    const recentHistory: Groq.Chat.ChatCompletionMessageParam[] =
      conversation.messages.slice(-20).map((m) => ({
        role: m.role,
        content: m.content,
      }));

    // Append new user message to history for the API call
    recentHistory.push({ role: "user", content: dto.message });

    const systemPrompt = buildTutorSystemPrompt(conversation.mode as any);
    const aiReply = await callGroq(systemPrompt, recentHistory);

    const userMessage: IMessage = {
      role: "user",
      content: dto.message,
      createdAt: new Date(),
    };
    const assistantMessage: IMessage = {
      role: "assistant",
      content: aiReply,
      createdAt: new Date(),
    };

    conversation.messages.push(userMessage, assistantMessage);
    await conversation.save();

    // Return only new messages — frontend appends them to the existing list
    return { conversationId: conversation._id, userMessage, assistantMessage };
  }

  async deleteConversation(id: string, userId: string) {
    const doc = await Conversation.findOneAndDelete({
      _id: id,
      userId: new Types.ObjectId(userId),
    });
    if (!doc) throw new Error("Conversation not found");
    return { message: "Conversation deleted" };
  }

  async clearMessages(id: string, userId: string) {
    const doc = await Conversation.findOneAndUpdate(
      { _id: id, userId: new Types.ObjectId(userId) },
      { $set: { messages: [] } },
      { new: true },
    );
    if (!doc) throw new Error("Conversation not found");
    return { message: "Conversation cleared" };
  }

  // Stateless quick question — no DB, used for inline hints on topic pages
  async quickAsk(question: string, context?: string) {
    const systemPrompt = buildTutorSystemPrompt("explain", context);
    const reply = await callGroq(systemPrompt, [
      { role: "user", content: question },
    ]);
    return { answer: reply };
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 2: RESUME REVIEWER
     Returns structured JSON with scores, strengths, gaps
  ───────────────────────────────────────────────────────── */
  async reviewResume(dto: ResumeReviewDto) {
    const system = `You are a professional career coach and resume expert specialising 
in IT and tech roles. Review the resume and return ONLY valid JSON — no extra text, 
no markdown. Use this exact format:
{
  "overallScore": <number 1-100>,
  "summary": "<2 sentence overview>",
  "strengths": ["<point>", "<point>", "<point>"],
  "weaknesses": ["<point>", "<point>", "<point>"],
  "suggestions": ["<actionable tip>", "<tip>", "<tip>"],
  "missingKeywords": ["<keyword>", "<keyword>"],
  "atsCompatibility": "<Good | Fair | Poor>",
  "verdict": "<one line final verdict>"
}`;

    const raw = await callGroq(
      system,
      [{ role: "user", content: `Review this resume:\n\n${dto.resumeText}` }],
      STRUCT_MODEL,
      1500,
    );

    return safeParseJson(raw);
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 3: PROJECT GENERATOR
     Returns 3 portfolio-worthy project ideas based on skills
  ───────────────────────────────────────────────────────── */
  async generateProjects(dto: ProjectGeneratorDto) {
    const system = `You are a creative software project mentor for IT students.
Generate practical, portfolio-worthy project ideas. Return ONLY valid JSON — 
no extra text, no markdown. Use this exact format:
{
  "projects": [
    {
      "title": "<project name>",
      "description": "<2-3 sentence description>",
      "techStack": ["<tech>", "<tech>", "<tech>"],
      "difficulty": "<Beginner | Intermediate | Advanced>",
      "estimatedTime": "<e.g. 2-3 weeks>",
      "keyFeatures": ["<feature>", "<feature>", "<feature>"],
      "whyImpressive": "<why this stands out in a portfolio>"
    }
  ]
}
Generate exactly 3 project ideas.`;

    const userMsg = `Skills: ${dto.skills.join(", ")}
Level: ${dto.level}
Interests: ${dto.interests}
Generate 3 portfolio project ideas.`;

    const raw = await callGroq(
      system,
      [{ role: "user", content: userMsg }],
      STRUCT_MODEL,
      2000,
    );

    return safeParseJson(raw);
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 4: SKILL GAP ANALYZER
     Compares current skills against a target role + roadmap
  ───────────────────────────────────────────────────────── */
  async analyzeSkillGap(dto: SkillGapDto) {
    const system = `You are a career development expert and tech hiring specialist.
Analyze the skill gap and return ONLY valid JSON — no extra text, no markdown.
Use this exact format:
{
  "targetRole": "<role name>",
  "matchScore": <number 0-100>,
  "currentStrengths": ["<skill>", "<skill>"],
  "missingSkills": [
    {
      "skill": "<skill name>",
      "priority": "<High | Medium | Low>",
      "reason": "<why this skill matters for the role>"
    }
  ],
  "recommendedCourses": ["<course/resource>", "<course/resource>"],
  "estimatedReadyTime": "<e.g. 3-6 months>",
  "roadmap": [
    { "step": 1, "action": "<what to do first>",  "timeframe": "<e.g. 2 weeks>" },
    { "step": 2, "action": "<what to do second>", "timeframe": "<e.g. 1 month>" },
    { "step": 3, "action": "<final step>",        "timeframe": "<e.g. 2 months>" }
  ],
  "verdict": "<motivational one-liner for the student>"
}`;

    const userMsg = `Current skills: ${dto.currentSkills.join(", ")}
Target role: ${dto.targetRole}
Analyze my skill gap and give me a roadmap.`;

    const raw = await callGroq(
      system,
      [{ role: "user", content: userMsg }],
      STRUCT_MODEL,
      2000,
    );

    return safeParseJson(raw);
  }

  /* ─────────────────────────────────────────────────────────
   SECTION 5: RESUME IMPROVER
   Takes original resume + review output → returns enhanced resume text
───────────────────────────────────────────────────────── */
  async improveResume(dto: ResumeImproveDto) {
    const fieldCtx = dto.targetField
      ? `The candidate is targeting: ${dto.targetField} roles.\n\n`
      : "";

    const system = `You are an elite professional resume writer specialising in IT and tech roles.
You will receive a resume and its AI review feedback.
Your job is to rewrite the resume incorporating ALL of the following:
1. Weave in the missing keywords NATURALLY — never stuff them in awkwardly
2. Apply every actionable suggestion from the review
3. Fix every identified weakness — add impact metrics where relevant
   (use placeholders like [X%] or [N users] if specific numbers are unknown)
4. Preserve ALL original experience, education, and skills — never invent or fabricate anything
5. Keep the candidate's authentic voice — professional but human
6. Use strong action verbs to start bullet points (Built, Designed, Led, Optimised, Reduced…)
7. Quantify achievements wherever possible

Return ONLY the improved resume text — no commentary, no explanations, no markdown headers.
The output should be ready to paste directly into a resume document.`;

    const userMsg = `${fieldCtx}ORIGINAL RESUME:
${dto.resumeText}

---
REVIEW FEEDBACK TO APPLY:
Weaknesses to fix: ${dto.review.weaknesses.join(" | ")}
Suggestions to apply: ${dto.review.suggestions.join(" | ")}
Missing keywords to add: ${dto.review.missingKeywords.join(", ")}
ATS compatibility issue: ${dto.review.atsCompatibility === "Poor" || dto.review.atsCompatibility === "Fair" ? "Needs improvement" : "Good"}

Now rewrite the resume applying all the feedback above.`;

    const improved = await callGroq(
      system,
      [{ role: "user", content: userMsg }],
      STRUCT_MODEL,
      2500,
    );
    return { improvedText: improved };
  }
}
