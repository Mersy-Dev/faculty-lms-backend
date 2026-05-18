import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isAdmin } from '../../middleware/role.middleware';
import {
  getTracks,
  getTrackById,
  createTrack,
  updateTrack,
  deactivateTrack,
  activateTrack,
  deleteTrack,
} from './tracks.controller';

// Mounted at /programmes/:programmeId/tracks  (mergeParams: true)
const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/',                              getTracks);
router.post('/',          isAdmin,           createTrack);
router.get('/:trackId',                      getTrackById);
router.put('/:trackId',   isAdmin,           updateTrack);
router.patch('/:trackId/deactivate', isAdmin, deactivateTrack);
router.patch('/:trackId/activate',   isAdmin, activateTrack);
router.delete('/:trackId', isAdmin,          deleteTrack);

export default router;