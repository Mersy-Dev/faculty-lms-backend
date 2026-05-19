import Groq from 'groq-sdk';
import { Types } from 'mongoose';
import { redis } from '../../config/redis';
import {
  CareerPath,
  SavedJob,
  InterviewQuestion,
  InterviewProgress,
} from '../../models/Career.model';
import {
  CareerPathDto,
  GetCareerPathsQueryDto,
  JobSearchDto,
  SaveJobDto,
  GetQuestionsDto,
  AddQuestionDto,
  UpsertProgressDto,
} from './career.schema';

/* ══════════════════════════════════════════════════════════════
   GROQ — only used for Career Path (AI roadmap)
══════════════════════════════════════════════════════════════ */
const groq         = new Groq({ apiKey: process.env.GROQ_API_KEY });
const STRUCT_MODEL = process.env.GROQ_STRUCT_MODEL ?? 'llama-3.3-70b-versatile';

async function callGroq(system: string, user: string, maxTokens = 2500): Promise<string> {
  const res = await groq.chat.completions.create({
    model:       STRUCT_MODEL,
    messages:    [{ role: 'system', content: system }, { role: 'user', content: user }],
    temperature: 0.6,
    max_tokens:  maxTokens,
    stream:      false,
  });
  return res.choices[0]?.message?.content ?? '';
}

function safeJson<T>(raw: string): T | { raw: string } {
  try {
    return JSON.parse(raw.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim()) as T;
  } catch {
    return { raw };
  }
}

/* ══════════════════════════════════════════════════════════════
   JSEARCH HELPER
   Docs: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
   Free tier: 200 req/month — results cached 2 hours in Redis
══════════════════════════════════════════════════════════════ */
const JSEARCH_HOST = 'jsearch.p.rapidapi.com';
const JSEARCH_BASE = `https://${JSEARCH_HOST}`;
const JOB_CACHE_TTL = 60 * 60 * 2; // 2 hours


interface JSearchJob {
  job_id:                    string;
  job_title:                 string;
  employer_name:             string;
  employer_logo?:            string;
  employer_website?:         string;
  job_employment_type:       string;
  job_apply_link:            string;
  job_description:           string;
  job_is_remote:             boolean;
  job_city?:                 string;
  job_state?:                string;
  job_country?:              string;
  job_posted_at_datetime_utc?:string;
  job_min_salary?:           number;
  job_max_salary?:           number;
  job_salary_currency?:      string;
  job_salary_period?:        string;
  job_required_skills?:      string[];
  job_highlights?: {
    Qualifications?:   string[];
    Responsibilities?: string[];
    Benefits?:         string[];
  };
}



interface JSearchResponse {
  status: string;
  data:   JSearchJob[];
}

async function fetchJSearch(params: Record<string, string>): Promise<JSearchJob[]> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    console.warn('[JobBoard] RAPIDAPI_KEY not set — returning empty results');
    return [];
  }

  const qs  = new URLSearchParams(params).toString();
  const url = `${JSEARCH_BASE}/search?${qs}`;

  const res = await fetch(url, {
    headers: {
      'X-RapidAPI-Key':  apiKey,
      'X-RapidAPI-Host': JSEARCH_HOST,
    },
  });

  if (!res.ok) throw new Error(`JSearch API error: ${res.status}`);
  const body = await res.json() as JSearchResponse;
  return body.data ?? [];
}

function formatSalary(job: JSearchJob): string | undefined {
  if (!job.job_min_salary && !job.job_max_salary) return undefined;
  const currency = job.job_salary_currency ?? 'USD';
  const period   = job.job_salary_period   ?? 'YEAR';
  const fmt      = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);

  if (job.job_min_salary && job.job_max_salary) {
    return `${fmt(job.job_min_salary)}–${fmt(job.job_max_salary)} / ${period.toLowerCase()}`;
  }
  return `${fmt(job.job_min_salary ?? job.job_max_salary!)} / ${period.toLowerCase()}`;
}

function formatLocation(job: JSearchJob): string {
  const parts = [job.job_city, job.job_state, job.job_country].filter(Boolean);
  return parts.join(', ') || 'Location not specified';
}

/* ══════════════════════════════════════════════════════════════
   CAREER SERVICE
══════════════════════════════════════════════════════════════ */
export class CareerService {

  /* ─────────────────────────────────────────────────────────
     SECTION 1 — CAREER PATH  (AI-powered, unchanged)
  ───────────────────────────────────────────────────────── */

  async generateCareerPath(dto: CareerPathDto, userId: string) {
    const system = `You are a senior tech career coach. Generate a detailed roadmap.
Return ONLY valid JSON — no extra text, no markdown:
{
  "targetRole": "<role>",
  "matchScore": <0-100>,
  "summary": "<2-3 sentence overview>",
  "estimatedTime": "<e.g. 4-6 months>",
  "verdict": "<one motivational sentence>",
  "phases": [
    {
      "phase": 1,
      "title": "<phase name>",
      "duration": "<e.g. 3-4 weeks>",
      "skills": ["<skill>"],
      "resources": ["<specific course/resource>"],
      "milestone": "<what student can build/demonstrate>"
    }
  ]
}
Generate 4-5 phases. Resources must be real and specific.`;

    const userMsg = `Current skills: ${dto.currentSkills.join(', ')}
Target role: ${dto.targetRole}
Experience level: ${dto.experienceLevel}`;

    const raw    = await callGroq(system, userMsg);
    const parsed = safeJson<any>(raw);

    return await CareerPath.create({
      userId:          new Types.ObjectId(userId),
      targetRole:      dto.targetRole,
      experienceLevel: dto.experienceLevel,
      currentSkills:   dto.currentSkills,
      matchScore:      (parsed as any).matchScore    ?? 0,
      summary:         (parsed as any).summary       ?? '',
      phases:          (parsed as any).phases        ?? [],
      estimatedTime:   (parsed as any).estimatedTime ?? '',
      verdict:         (parsed as any).verdict       ?? '',
    });
  }

  async getCareerPaths(userId: string, query: GetCareerPathsQueryDto) {
    const skip  = (query.page - 1) * query.limit;
    const total = await CareerPath.countDocuments({ userId: new Types.ObjectId(userId) });
    const paths = await CareerPath.find({ userId: new Types.ObjectId(userId) })
      .select('targetRole experienceLevel matchScore estimatedTime verdict createdAt')
      .sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean();
    return { paths, total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) };
  }

  async getCareerPathById(id: string, userId: string) {
    const path = await CareerPath.findOne({ _id: id, userId: new Types.ObjectId(userId) }).lean();
    if (!path) throw new Error('Career path not found');
    return path;
  }

  async deleteCareerPath(id: string, userId: string) {
    const doc = await CareerPath.findOneAndDelete({ _id: id, userId: new Types.ObjectId(userId) });
    if (!doc) throw new Error('Career path not found');
    return { message: 'Career path deleted' };
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 2 — JOB BOARD  (JSearch API + Redis cache)
     No AI. Students search by field, results are cached.
     "Apply" links directly to the original job posting.
  ───────────────────────────────────────────────────────── */

  async searchJobs(dto: JobSearchDto) {
    // Build cache key from all search params
    const cacheKey = `jobs:${dto.query}:${dto.page}:${dto.type ?? 'any'}:${dto.remote ?? 'any'}:${dto.datePost}`;

    // 1 — Check Redis cache
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch { /* Redis miss — continue to API */ }

    // 2 — Build JSearch params
    const params: Record<string, string> = {
      query:       dto.query,
      page:        String(dto.page),
      num_results: '10',
      date_posted: dto.datePost,
    };
    if (dto.type)   params.employment_types  = dto.type;
    if (dto.remote) params.remote_jobs_only  = 'true';

    // 3 — Call API
    const raw = await fetchJSearch(params);

    // 4 — Normalise to a clean shape for the frontend
    const jobs = raw.map(j => ({
      id:           j.job_id,
      title:        j.job_title,
      company:      j.employer_name,
      logoUrl:      j.employer_logo ?? null,
      type:         j.job_employment_type,
      isRemote:     j.job_is_remote,
      location:     formatLocation(j),
      salary:       formatSalary(j) ?? null,
      applyUrl:     j.job_apply_link,
      description:  j.job_description,
      skills:       j.job_required_skills ?? [],
      highlights:   j.job_highlights ?? {},
      postedAt:     j.job_posted_at_datetime_utc ?? null,
    }));

    const result = { jobs, query: dto.query, page: dto.page };

    // 5 — Cache result
    try {
      await redis.set(cacheKey, JSON.stringify(result), 'EX', JOB_CACHE_TTL);
    } catch { /* non-fatal */ }

    return result;
  }

  // Save (bookmark) a job for a student
  async saveJob(dto: SaveJobDto, userId: string) {
    // upsert — if already saved, update; otherwise insert
    const saved = await SavedJob.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), externalId: dto.externalId },
      { $set: { ...dto, userId: new Types.ObjectId(userId), savedAt: new Date() } },
      { upsert: true, new: true },
    );
    return saved;
  }

  async getSavedJobs(userId: string) {
    return SavedJob.find({ userId: new Types.ObjectId(userId) })
      .sort({ savedAt: -1 })
      .lean();
  }

  async unsaveJob(externalId: string, userId: string) {
    const doc = await SavedJob.findOneAndDelete({
      userId:     new Types.ObjectId(userId),
      externalId,
    });
    if (!doc) throw new Error('Saved job not found');
    return { message: 'Job removed from saved list' };
  }

  // Check which of a list of job IDs are saved by this user
  async getSavedStatus(externalIds: string[], userId: string): Promise<Record<string, boolean>> {
    const saved = await SavedJob.find({
      userId:     new Types.ObjectId(userId),
      externalId: { $in: externalIds },
    }).select('externalId').lean();

    const savedSet = new Set(saved.map(s => s.externalId));
    return Object.fromEntries(externalIds.map(id => [id, savedSet.has(id)]));
  }

  /* ─────────────────────────────────────────────────────────
     SECTION 3 — INTERVIEW PREP  (question bank, no AI)
     Questions are seeded once via seed/interviewQuestions.ts
     Faculty can add more via POST /career/interview/questions
  ───────────────────────────────────────────────────────── */

  // Distinct list of available roles (for the role selector dropdown)
  async getInterviewRoles(): Promise<string[]> {
    return InterviewQuestion.distinct('role');
  }

  async getQuestions(dto: GetQuestionsDto, userId: string) {
    const filter: Record<string, any> = {};
    if (dto.role)       filter.role       = dto.role;
    if (dto.category)   filter.category   = dto.category;
    if (dto.difficulty) filter.difficulty = dto.difficulty;
    if (dto.search) {
      filter.$text = { $search: dto.search };
    }

    const skip  = (dto.page - 1) * dto.limit;
    const total = await InterviewQuestion.countDocuments(filter);

    const questions = await InterviewQuestion.find(filter)
      .select('-modelAnswer -hints') // don't send answers with the list — revealed on demand
      .sort({ difficulty: 1, createdAt: 1 })
      .skip(skip)
      .limit(dto.limit)
      .lean();

    // Attach progress for this user
    const ids      = questions.map(q => q._id);
    const progress = await InterviewProgress.find({
      userId:     new Types.ObjectId(userId),
      questionId: { $in: ids },
    }).lean();

    const progressMap = new Map(progress.map(p => [p.questionId.toString(), p.status]));

    const enriched = questions.map(q => ({
      ...q,
      progress: progressMap.get(q._id.toString()) ?? null,
    }));

    return { questions: enriched, total, page: dto.page, limit: dto.limit, totalPages: Math.ceil(total / dto.limit) };
  }

  // Reveal model answer + hints for a single question
  async getQuestionDetail(questionId: string, userId: string) {
    const question = await InterviewQuestion.findById(questionId).lean();
    if (!question) throw new Error('Question not found');

    const progress = await InterviewProgress.findOne({
      userId:     new Types.ObjectId(userId),
      questionId: new Types.ObjectId(questionId),
    }).lean();

    return { ...question, progress: progress?.status ?? null };
  }

  // Mark a question as reviewed or starred (upsert)
  async upsertProgress(dto: UpsertProgressDto, userId: string) {
    const question = await InterviewQuestion.findById(dto.questionId);
    if (!question) throw new Error('Question not found');

    return InterviewProgress.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), questionId: new Types.ObjectId(dto.questionId) },
      { $set: { status: dto.status, savedAt: new Date() } },
      { upsert: true, new: true },
    );
  }

  // Remove progress mark (un-review / un-star)
  async removeProgress(questionId: string, userId: string) {
    await InterviewProgress.findOneAndDelete({
      userId:     new Types.ObjectId(userId),
      questionId: new Types.ObjectId(questionId),
    });
    return { message: 'Progress removed' };
  }

  // Student's overall progress summary
  async getProgressSummary(userId: string, role?: string) {
    const questionFilter: Record<string, any> = {};
    if (role) questionFilter.role = role;

    const totalQuestions = await InterviewQuestion.countDocuments(questionFilter);

    const questionIds = role
      ? (await InterviewQuestion.find(questionFilter).select('_id').lean()).map(q => q._id)
      : null;

    const progressFilter: Record<string, any> = { userId: new Types.ObjectId(userId) };
    if (questionIds) progressFilter.questionId = { $in: questionIds };

    const [reviewed, starred] = await Promise.all([
      InterviewProgress.countDocuments({ ...progressFilter, status: 'reviewed' }),
      InterviewProgress.countDocuments({ ...progressFilter, status: 'starred'  }),
    ]);

    return { totalQuestions, reviewed, starred, remaining: totalQuestions - reviewed };
  }

  // Faculty: add a new question to the bank
  async addQuestion(dto: AddQuestionDto, facultyId: string) {
    return InterviewQuestion.create({
      ...dto,
      addedBy: new Types.ObjectId(facultyId),
    });
  }

  // Faculty/Admin: delete a question
  async deleteQuestion(questionId: string) {
    const doc = await InterviewQuestion.findByIdAndDelete(questionId);
    if (!doc) throw new Error('Question not found');
    return { message: 'Question deleted' };
  }
}