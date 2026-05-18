import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isFaculty, isAdmin } from '../../middleware/role.middleware';
import * as ctrl from './courses.controller';
import {
  uploadCourseCover,
  deleteCourseCover,
} from './courses.upload.controller';

import { uploadCoverImage } from '../../middleware/upload.middleware';

const router = Router();

router.use(authenticate);

// ── Course CRUD ──────────────────────────────────────────────────
router.get('/',       ctrl.getCourses);
router.post('/',      isFaculty, ctrl.createCourse);
router.get('/topic-search', authenticate, ctrl.topicSearch);

router.get('/:id',    ctrl.getCourseById);          // ← removed isFaculty; service checks enrollment for students
router.put('/:id',    isFaculty, ctrl.updateCourse);
router.delete('/:id', isAdmin,   ctrl.deleteCourse);

// ── Archive / restore ───────────────────────── ───────────────────
router.patch('/:id/archive', isFaculty, ctrl.archiveCourse);
router.patch('/:id/restore', isFaculty, ctrl.restoreCourse);

// ── Cover image ──────────────────────────────────────────────────
router.post(
  '/:id/cover',
  isFaculty,
  uploadCoverImage,
  uploadCourseCover,
);
router.delete('/:id/cover', isFaculty, deleteCourseCover);

// ── Enrollment ───────────────────────────────────────────────────
router.get('/:id/students',                             isFaculty, ctrl.getEnrolledStudents);
router.post('/:id/enroll',              isFaculty,      ctrl.enrollStudents);
router.delete('/:id/enroll/:studentId', isFaculty,      ctrl.removeStudent);

// ── Modules ──────────────────────────────────────────────────────
router.get('/:id/modules',                              ctrl.getModules);        // students can read
router.patch('/:id/modules/reorder',    isFaculty,      ctrl.reorderModules);
router.post('/:id/modules',             isFaculty,      ctrl.addModule);
router.put('/:id/modules/:moduleId',    isFaculty,      ctrl.updateModule);
router.delete('/:id/modules/:moduleId', isFaculty,      ctrl.removeModule);

// ── Topics (inside a module) ─────────────────────────────────────
// GET /api/courses/topic-search?q=css
router.post('/:id/modules/:moduleId/topics',                isFaculty, ctrl.addTopic);
router.put('/:id/modules/:moduleId/topics/:topicId',        isFaculty, ctrl.updateTopic);
router.delete('/:id/modules/:moduleId/topics/:topicId',     isFaculty, ctrl.removeTopic);

// ── Sessions ─────────────────────────────────────────────────────
router.get('/:id/sessions',                               ctrl.getSessions);     // students can read
router.post('/:id/sessions',            isFaculty,        ctrl.addSession);
router.put('/:id/sessions/:sessionId',  isFaculty,        ctrl.updateSession);
router.delete('/:id/sessions/:sessionId', isFaculty,      ctrl.removeSession);

// ── Assessments ──────────────────────────────────────────────────
router.get('/:id/assessments',                                   ctrl.getAssessments);  // students can read
router.post('/:id/assessments',              isFaculty,          ctrl.addAssessment);
router.put('/:id/assessments/:assessmentId', isFaculty,          ctrl.updateAssessment);
router.delete('/:id/assessments/:assessmentId', isFaculty,       ctrl.removeAssessment);

export default router;