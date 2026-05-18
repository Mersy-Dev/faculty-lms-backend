import { Request, Response } from "express";
import { CourseService } from "./courses.service";
import { Course } from "../../models/Course.model";
import {
  GetCoursesQuerySchema,
  CreateCourseSchema,
  UpdateCourseSchema,
  EnrollStudentsSchema,
  ModuleSchema,
  UpdateModuleSchema,
  TopicSchema,
  UpdateTopicSchema,
  CreateSessionSchema,
  UpdateSessionSchema,
  CreateAssessmentSchema,
  UpdateAssessmentSchema,
  ReorderItemsSchema,
} from "./courses.schema";

const svc = new CourseService();

// ── Helpers ──────────────────────────────────────────────────────

const statusFor = (msg: string) =>
  msg.includes("not found")
    ? 404
    : msg.includes("permission") ||
        msg.includes("denied") ||
        msg.includes("not enrolled")
      ? 403
      : 400;

// ── Course CRUD ──────────────────────────────────────────────────

export const getCourses = async (req: Request, res: Response) => {
  try {
    const query = GetCoursesQuerySchema.parse(req.query);
    const result = await svc.getCourses(
      query,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const topicSearch = async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string)?.trim();
    const limit = Math.min(Number(req.query.limit) || 4, 10);

    if (!q || q.length < 2) {
      return res.json({ success: true, data: { courses: [] } });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    const courses = await Course.find({
      $or: [
        { title: regex },
        { description: regex },
        { tags: regex },
        { "modules.title": regex },
        { "modules.topics.title": regex },
      ],
    })
      .select(
        "title code description tags thumbnail rating totalStudents duration semester level",
      )
      .limit(limit)
      .lean();

    res.json({ success: true, data: { courses } });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  try {
    const result = await svc.getCourseById(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const createCourse = async (req: Request, res: Response) => {
  try {
    const dto = CreateCourseSchema.parse(req.body);
    const result = await svc.createCourse(dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const dto = UpdateCourseSchema.parse(req.body);
    const result = await svc.updateCourse(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const archiveCourse = async (req: Request, res: Response) => {
  try {
    const result = await svc.archiveCourse(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const restoreCourse = async (req: Request, res: Response) => {
  try {
    const result = await svc.restoreCourse(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const result = await svc.deleteCourse(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

// ── Enrollment ───────────────────────────────────────────────────

export const enrollStudents = async (req: Request, res: Response) => {
  try {
    const dto = EnrollStudentsSchema.parse(req.body);
    const result = await svc.enrollStudents(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const removeStudent = async (req: Request, res: Response) => {
  try {
    const result = await svc.removeStudent(
      req.params.id as string,
      req.params.studentId as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const getEnrolledStudents = async (req: Request, res: Response) => {
  try {
    const result = await svc.getEnrolledStudents(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

// ── Modules ──────────────────────────────────────────────────────

export const getModules = async (req: Request, res: Response) => {
  try {
    const result = await svc.getModules(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const addModule = async (req: Request, res: Response) => {
  try {
    const dto = ModuleSchema.parse(req.body);
    const result = await svc.addModule(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const updateModule = async (req: Request, res: Response) => {
  try {
    const dto = UpdateModuleSchema.parse(req.body);
    const result = await svc.updateModule(
      req.params.id as string,
      req.params.moduleId as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const removeModule = async (req: Request, res: Response) => {
  try {
    const result = await svc.removeModule(
      req.params.id as string,
      req.params.moduleId as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const reorderModules = async (req: Request, res: Response) => {
  try {
    const { ids } = ReorderItemsSchema.parse(req.body);
    const result = await svc.reorderModules(
      req.params.id as string,
      ids,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

// ── Topics ───────────────────────────────────────────────────────

export const addTopic = async (req: Request, res: Response) => {
  try {
    const dto = TopicSchema.parse(req.body);
    const result = await svc.addTopic(
      req.params.id as string,
      req.params.moduleId as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const updateTopic = async (req: Request, res: Response) => {
  try {
    const dto = UpdateTopicSchema.parse(req.body);
    const result = await svc.updateTopic(
      req.params.id as string,
      req.params.moduleId as string,
      req.params.topicId as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const removeTopic = async (req: Request, res: Response) => {
  try {
    const result = await svc.removeTopic(
      req.params.id as string,
      req.params.moduleId as string,
      req.params.topicId as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

// ── Sessions ─────────────────────────────────────────────────────

export const getSessions = async (req: Request, res: Response) => {
  try {
    const result = await svc.getSessions(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const addSession = async (req: Request, res: Response) => {
  try {
    const dto = CreateSessionSchema.parse(req.body);
    const result = await svc.addSession(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const updateSession = async (req: Request, res: Response) => {
  try {
    const dto = UpdateSessionSchema.parse(req.body);
    const result = await svc.updateSession(
      req.params.id as string,
      req.params.sessionId as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const removeSession = async (req: Request, res: Response) => {
  try {
    const result = await svc.removeSession(
      req.params.id as string,
      req.params.sessionId as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

// ── Assessments ──────────────────────────────────────────────────

export const getAssessments = async (req: Request, res: Response) => {
  try {
    const result = await svc.getAssessments(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const addAssessment = async (req: Request, res: Response) => {
  try {
    const dto = CreateAssessmentSchema.parse(req.body);
    const result = await svc.addAssessment(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const updateAssessment = async (req: Request, res: Response) => {
  try {
    const dto = UpdateAssessmentSchema.parse(req.body);
    const result = await svc.updateAssessment(
      req.params.id as string,
      req.params.assessmentId as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};

export const removeAssessment = async (req: Request, res: Response) => {
  try {
    const result = await svc.removeAssessment(
      req.params.id as string,
      req.params.assessmentId as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res
      .status(statusFor(err.message))
      .json({ success: false, message: err.message });
  }
};
