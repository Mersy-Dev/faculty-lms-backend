import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isFaculty } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { CreateAssignmentSchema, UpdateAssignmentSchema } from './assignments.schema';
import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from './assignments.controller';

const router = Router();

router.use(authenticate);

router.get('/',     getAssignments);
router.get('/:id',  getAssignmentById);
router.post('/',    isFaculty, validate(CreateAssignmentSchema), createAssignment);
router.put('/:id',  isFaculty, validate(UpdateAssignmentSchema), updateAssignment);
router.delete('/:id', isFaculty, deleteAssignment);

export default router;