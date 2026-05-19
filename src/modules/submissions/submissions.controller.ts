import { Request, Response } from "express";
import { SubmissionService } from "./submissions.service";
import {
  CreateSubmissionSchema,
  GetSubmissionsQuerySchema,
  GradeSubmissionSchema,
} from "./submissions.schema";

const submissionService = new SubmissionService();

export const getSubmissions = async (req: Request, res: Response) => {
  try {
    const query = GetSubmissionsQuerySchema.parse(
      req.query as Record<string, string>,
    );
    const result = await submissionService.getSubmissions(query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getSubmissionById = async (req: Request, res: Response) => {
  try {
    const result = await submissionService.getSubmissionById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes("not found") ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

export const createSubmission = async (req: Request, res: Response) => {
  try {
    // Merge uploaded file path into body BEFORE schema validation.
    // req.file is populated by multer (only present for multipart requests).
    // req.body fields come from FormData text fields.
    const raw = { ...req.body };

    if (req.file) {
      const backendUrl =
        process.env.BACKEND_URL ??
        `http://localhost:${process.env.PORT ?? 5000}`;
      raw.fileUrl = `${backendUrl}/uploads/submissions/${req.file.filename}`;
      raw.contentType = raw.contentType ?? "FILE";
    }

    // Validate after merging so Zod sees fileUrl
    const dto = CreateSubmissionSchema.parse(raw);
    const result = await submissionService.createSubmission(
      dto,
      req.user!.userId,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes("not found") ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

export const gradeSubmission = async (req: Request, res: Response) => {
  try {
    const dto = GradeSubmissionSchema.parse(req.body);
    const result = await submissionService.gradeSubmission(
      req.params.id as string,
      dto,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes("not found")
      ? 404
      : err.message.includes("permission")
        ? 403
        : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

export const deleteSubmission = async (req: Request, res: Response) => {
  try {
    const result = await submissionService.deleteSubmission(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes("not found")
      ? 404
      : err.message.includes("permission")
        ? 403
        : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};
