import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../../middleware/auth.middleware';
import { isFaculty } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { GradeSubmissionSchema } from './submissions.schema';
import {
  getSubmissions,
  getSubmissionById,
  createSubmission,
  gradeSubmission,
  deleteSubmission,
} from './submissions.controller';


// ── Mirror your existing UPLOAD_DIR setup ─────────────────────────
const UPLOAD_DIR = path.resolve('uploads');  // same root your app.use('/uploads') serves
const SUBMISSIONS_DIR = path.join(UPLOAD_DIR, 'submissions');

// Create the folder if it doesn't exist yet
if (!fs.existsSync(SUBMISSIONS_DIR)) {
  fs.mkdirSync(SUBMISSIONS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, SUBMISSIONS_DIR),
  filename:    (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

const router = Router();
router.use(authenticate);

router.get('/',              getSubmissions);
router.get('/:id',           getSubmissionById);

// upload.single('file') runs first so req.file and req.body are both populated
// before the controller validates and calls the service
router.post('/',             upload.single('file'), createSubmission);

router.patch('/:id/grade',   isFaculty, validate(GradeSubmissionSchema), gradeSubmission);
router.delete('/:id',        deleteSubmission);

export default router;