import Groq from 'groq-sdk';
import { Types } from 'mongoose';
import {
  CareerPath,
  InterviewSession,
  JobListing,
  JobApplication,
} from '../../models/Career.model';
import {
  CareerPathDto,
  GetCareerPathsQueryDto,
  StartInterviewDto,
  SubmitAnswerDto,
  GetInterviewSessionsQueryDto,
  CreateJobDto,
  UpdateJobDto,
  GetJobsQueryDto,
  ApplyJobDto,
  UpdateApplicationStatusDto,
  GetApplicationsQueryDto,
} from './career.schema';

/* ══════════════════════════════════════════════════════════════
   GROQ SETUP  (mirrors ai-tutor.service.ts)
══════════════════════════════════════════════════════════════ */

const groq        = new Groq({ apiKey: process.env.GROQ_API_KEY });
const STRUCT_MODEL = process.env.GROQ_STRUCT_MODEL ?? 'llama-3.3-70b-versatile';

async function callGroq(
  systemPrompt: string,
  userMessage:  string,
  maxTokens     = 2000,
): Promise<string> {
  const completion = await groq.chat.completions.create({
    model:      STRUCT_MODEL,
    messages:   [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userMessage  },
    ],
    temperature: 0.6,
    max_tokens:  maxTokens,
    stream:      false,
  });
  return completion.choices[0]?.message?.content ?? 'No response generated.';
}

function safeParseJson<T>(raw: string): T | { raw: string } {
  try {
    const cleaned = raw
      .replace(/```json\n?/gi, '')
      .replace(/```\n?/g, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return { raw };
  }
}

/* ══════════════════════════════════════════════════════════════
   CAREER SERVICE
══════════════════════════════════════════════════════════════ */

export class CareerService {

  /* ─────────────────────────────────────────────────────────
     SECTION 1 — CAREER PATH
  ───────────────────────────────────────────────────────── */

  async generateCareerPath(dto: CareerPathDto, userId: string) {
    const system = `You are a senior tech career coach and hiring expert.
Generate a detailed, practical career roadmap. Return ONLY valid JSON — no extra text, no markdown.
Use EXACTLY this format:
{
  "targetRole":    "<role>",
  "matchScore":    <0-100>,
  "summary":       "<2-3 sentence overview of where they stand and what lies ahead>",
  "estimatedTime": "<e.g. 4–6 months>",
  "verdict":       "<one motivational sentence>",
  "phases": [
    {
      "phase":     1,
      "title":     "<phase name e.g. 'Foundations'>",
      "duration":  "<e.g. '3–4 weeks'>",
      "skills":    ["<skill>", "<skill>"],
      "resources": ["<resource/course name>", "<resource>"],
      "milestone": "<what the student can build or demonstrate after this phase>"
    }
  ]
}
Generate 4–5 phases that build on each other logically. Resources should be real and specific 
(e.g. "freeCodeCamp – Responsive Web Design", "CS50 on edX", "The Odin Project").`;

    const userMsg = `Current skills: ${dto.currentSkills.join(', ')}
Target role: ${dto.targetRole}
Experience level: ${dto.experienceLevel}
Generate a full career roadmap.`;

    const raw    = await callGroq(system, userMsg, 2500);
    const parsed = safeParseJson<any>(raw);

    // Persist to DB
    const saved = await CareerPath.create({
      userId:          new Types.ObjectId(userId),
      targetRole:      dto.targetRole,
      experienceLevel: dto.experienceLevel,
      currentSkills:   dto.currentSkills,
      matchScore:      (parsed as any).matchScore  ?? 0,
      summary:         (parsed as any).summary     ?? '',
      phases:          (parsed as any).phases      ?? [],
      estimatedTime:   (parsed as any).estimatedTime ?? '',
      verdict:         (parsed as any).verdict     ?? '',
    });

    return saved;
  }

  async getCareerPaths(userId: string, query: GetCareerPathsQueryDto) {
    const skip  = (query.page - 1) * query.limit;
    const total = await CareerPath.countDocuments({ userId: new Types.ObjectId(userId) });

    const paths = await CareerPath.find({ userId: new Types.ObjectId(userId) })
      .select('targetRole experienceLevel matchScore estimatedTime verdict createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      paths,
      total,
      page:       query.page,
      limit:      query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async getCareerPathById(id: string, userId: string) {
    const path = await CareerPath.findOne({
      _id:    id,
      userId: new Types.ObjectId(userId),
    }).lean();
    if (!path) throw new Error('Career path not found');
    return path;
  }

  async deleteCareerPath(id: string, userId: string) {
    const doc = await CareerPath.findOneAndDelete({
      _id:    id,
      userId: new Types.ObjectId(userId),
    });
    if (!doc) throw new Error('Career path not found');
    return { message: 'Career path deleted' };
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 2 — INTERVIEW PREP
  ───────────────────────────────────────────────────────── */

  async startInterview(dto: StartInterviewDto, userId: string) {
    const typeInstruction =
      dto.focusArea === 'technical'  ? 'All questions must be technical (coding, system design, concepts).' :
      dto.focusArea === 'behavioral' ? 'All questions must be behavioral (STAR method, soft skills, team scenarios).' :
      'Mix technical, behavioral, and situational questions roughly equally.';

    const system = `You are an expert technical interviewer at a top tech company.
Generate realistic interview questions. Return ONLY valid JSON — no extra text, no markdown.
Use EXACTLY this format:
{
  "questions": [
    {
      "index":    0,
      "question": "<the interview question>",
      "type":     "<technical | behavioral | situational>"
    }
  ]
}
${typeInstruction}
Difficulty: ${dto.difficulty}. Generate exactly ${dto.questionCount} questions.
Questions should be specific to the role and progressively challenging.`;

    const raw    = await callGroq(system, `Role: ${dto.targetRole}`, 1500);
    const parsed = safeParseJson<{ questions: any[] }>(raw);

    const questions = Array.isArray((parsed as any).questions)
      ? (parsed as any).questions
      : [];

    const session = await InterviewSession.create({
      userId:     new Types.ObjectId(userId),
      targetRole: dto.targetRole,
      difficulty: dto.difficulty,
      focusArea:  dto.focusArea,
      questions,
      status:     'in-progress',
    });

    return session;
  }

  async submitAnswer(sessionId: string, dto: SubmitAnswerDto, userId: string) {
    const session = await InterviewSession.findOne({
      _id:    sessionId,
      userId: new Types.ObjectId(userId),
    });
    if (!session) throw new Error('Interview session not found');
    if (session.status === 'completed') throw new Error('Interview already completed');

    const q = session.questions[dto.questionIndex];
    if (!q) throw new Error(`Question index ${dto.questionIndex} not found`);

    const system = `You are an expert technical interviewer giving feedback on interview answers.
Return ONLY valid JSON — no extra text, no markdown.
Use EXACTLY this format:
{
  "score":           <0-10>,
  "feedback":        "<2-3 sentences: what was good, what was missing, why this score>",
  "improvedAnswer":  "<a model answer the candidate can learn from>"
}
Be honest but constructive. Score strictly based on role relevance, depth, and clarity.`;

    const userMsg = `Role: ${session.targetRole}
Question (${q.type}): ${q.question}
Candidate's answer: ${dto.answer}
Evaluate this answer.`;

    const raw    = await callGroq(system, userMsg, 1000);
    const parsed = safeParseJson<any>(raw);

    // Update the specific question in the array
    session.questions[dto.questionIndex].userAnswer    = dto.answer;
    session.questions[dto.questionIndex].feedback      = (parsed as any).feedback      ?? '';
    session.questions[dto.questionIndex].improvedAnswer = (parsed as any).improvedAnswer ?? '';
    session.questions[dto.questionIndex].score         = (parsed as any).score         ?? 0;
    session.questions[dto.questionIndex].answeredAt    = new Date();
    session.markModified('questions');

    // Check if all questions answered → auto-complete
    const answered = session.questions.filter(q => q.userAnswer !== undefined);
    if (answered.length === session.questions.length) {
      const total        = answered.reduce((sum, q) => sum + (q.score ?? 0), 0);
      session.overallScore = Math.round((total / answered.length) * 10); // convert to /100
      session.status       = 'completed';
      session.completedAt  = new Date();
    }

    await session.save();

    return {
      questionIndex:  dto.questionIndex,
      score:          (parsed as any).score,
      feedback:       (parsed as any).feedback,
      improvedAnswer: (parsed as any).improvedAnswer,
      sessionStatus:  session.status,
      overallScore:   session.overallScore,
    };
  }

  async getInterviewSessions(userId: string, query: GetInterviewSessionsQueryDto) {
    const filter: Record<string, any> = { userId: new Types.ObjectId(userId) };
    if (query.status) filter.status = query.status;

    const skip  = (query.page - 1) * query.limit;
    const total = await InterviewSession.countDocuments(filter);

    const sessions = await InterviewSession.find(filter)
      .select('targetRole difficulty focusArea status overallScore createdAt completedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      sessions,
      total,
      page:       query.page,
      limit:      query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async getInterviewSessionById(id: string, userId: string) {
    const session = await InterviewSession.findOne({
      _id:    id,
      userId: new Types.ObjectId(userId),
    }).lean();
    if (!session) throw new Error('Interview session not found');
    return session;
  }

  async deleteInterviewSession(id: string, userId: string) {
    const doc = await InterviewSession.findOneAndDelete({
      _id:    id,
      userId: new Types.ObjectId(userId),
    });
    if (!doc) throw new Error('Interview session not found');
    return { message: 'Interview session deleted' };
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 3 — JOB BOARD: LISTINGS (recruiter)
  ───────────────────────────────────────────────────────── */

  async createJob(dto: CreateJobDto, recruiterId: string) {
    const job = await JobListing.create({
      ...dto,
      recruiterId: new Types.ObjectId(recruiterId),
      deadline:    dto.deadline ? new Date(dto.deadline) : undefined,
    });
    return job;
  }

  async getJobs(query: GetJobsQueryDto) {
    const filter: Record<string, any> = {};

    // Default to active only unless recruiter explicitly filters
    filter.status = query.status ?? 'active';

    if (query.type)     filter.type     = query.type;
    if (query.isRemote !== undefined) filter.isRemote = query.isRemote;

    // Skill filter — match any of the comma-separated skills
    if (query.skills) {
      const skillList = query.skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillList.length) filter.skills = { $in: skillList };
    }

    // Full-text search across title, company, role, description
    if (query.search) {
      filter.$text = { $search: query.search };
    }

    const skip  = (query.page - 1) * query.limit;
    const total = await JobListing.countDocuments(filter);

    const jobs = await JobListing.find(filter)
      .select('-description')   // description is heavy — excluded from list view
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      jobs,
      total,
      page:       query.page,
      limit:      query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async getJobById(id: string) {
    const job = await JobListing.findById(id).lean();
    if (!job) throw new Error('Job listing not found');
    return job;
  }

  async updateJob(id: string, dto: UpdateJobDto, recruiterId: string) {
    const job = await JobListing.findOneAndUpdate(
      { _id: id, recruiterId: new Types.ObjectId(recruiterId) },
      {
        ...dto,
        ...(dto.deadline ? { deadline: new Date(dto.deadline) } : {}),
      },
      { new: true },
    );
    if (!job) throw new Error('Job listing not found');
    return job;
  }

  async deleteJob(id: string, recruiterId: string) {
    const doc = await JobListing.findOneAndDelete({
      _id:         id,
      recruiterId: new Types.ObjectId(recruiterId),
    });
    if (!doc) throw new Error('Job listing not found');
    return { message: 'Job listing deleted' };
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 4 — JOB BOARD: APPLICATIONS (student + recruiter)
  ───────────────────────────────────────────────────────── */

  async applyToJob(jobId: string, dto: ApplyJobDto, studentId: string) {
    // Verify job exists and is still active
    const job = await JobListing.findById(jobId);
    if (!job)               throw new Error('Job listing not found');
    if (job.status === 'closed') throw new Error('This job is no longer accepting applications');

    // Check for duplicate application
    const existing = await JobApplication.findOne({
      jobId:     new Types.ObjectId(jobId),
      studentId: new Types.ObjectId(studentId),
    });
    if (existing) throw new Error('You have already applied to this job');

    const application = await JobApplication.create({
      jobId:       new Types.ObjectId(jobId),
      studentId:   new Types.ObjectId(studentId),
      coverLetter: dto.coverLetter,
      resumeText:  dto.resumeText,
    });

    // Increment applicant counter on the listing
    await JobListing.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

    return application;
  }

  // Recruiter: see all applicants for a specific listing
  async getApplicationsForJob(
    jobId:       string,
    recruiterId: string,
    query:       GetApplicationsQueryDto,
  ) {
    // Verify the recruiter owns this listing
    const job = await JobListing.findOne({ _id: jobId, recruiterId: new Types.ObjectId(recruiterId) });
    if (!job) throw new Error('Job listing not found');

    const filter: Record<string, any> = { jobId: new Types.ObjectId(jobId) };
    if (query.status) filter.status = query.status;

    const skip  = (query.page - 1) * query.limit;
    const total = await JobApplication.countDocuments(filter);

    const applications = await JobApplication.find(filter)
      .populate('studentId', 'name email')   // pull in basic student info
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      applications,
      total,
      page:       query.page,
      limit:      query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  // Student: see their own applications across all jobs
  async getMyApplications(studentId: string, query: GetApplicationsQueryDto) {
    const filter: Record<string, any> = { studentId: new Types.ObjectId(studentId) };
    if (query.status) filter.status = query.status;

    const skip  = (query.page - 1) * query.limit;
    const total = await JobApplication.countDocuments(filter);

    const applications = await JobApplication.find(filter)
      .populate('jobId', 'title company type role isRemote status')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      applications,
      total,
      page:       query.page,
      limit:      query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  // Recruiter: update application status (shortlist / reject / hire)
  async updateApplicationStatus(
    applicationId: string,
    dto:           UpdateApplicationStatusDto,
    recruiterId:   string,
  ) {
    // Verify the recruiter owns the job that this application belongs to
    const application = await JobApplication.findById(applicationId).populate('jobId');
    if (!application) throw new Error('Application not found');

    const job = application.jobId as any;
    if (job.recruiterId.toString() !== recruiterId) {
      throw new Error('Not authorised to update this application');
    }

    application.status = dto.status;
    if (dto.note) application.note = dto.note;
    await application.save();

    return application;
  }
}