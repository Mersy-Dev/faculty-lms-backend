import { TrackRepository } from './tracks.repository';
import { Course } from '../../models/Course.model';
import { CreateTrackDto, UpdateTrackDto } from './tracks.schema';

const trackRepo = new TrackRepository();

export class TrackService {

  // ─────────────────────────────────────────────
  // LIST — all tracks for a programme
  // ─────────────────────────────────────────────
  async getTracksByProgramme(programmeId: string) {
    return trackRepo.findByProgramme(programmeId);
  }

  // ─────────────────────────────────────────────
  // GET ONE
  // ─────────────────────────────────────────────
  async getTrackById(trackId: string) {
    const track = await trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    // Attach course count for context
    const courseCount = await Course.countDocuments({ trackId, isArchived: false });
    return { ...track, courseCount };
  }

  // ─────────────────────────────────────────────
  // CREATE — admin only
  // ─────────────────────────────────────────────
  async createTrack(programmeId: string, dto: CreateTrackDto) {
    const existing = await trackRepo.findByCode(programmeId, dto.code);
    if (existing) {
      throw new Error(`Track code "${dto.code}" already exists in this programme`);
    }
    return trackRepo.create(programmeId, dto);
  }

  // ─────────────────────────────────────────────
  // UPDATE — admin only
  // ─────────────────────────────────────────────
  async updateTrack(trackId: string, dto: UpdateTrackDto) {
    const track = await trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    if (dto.code && dto.code !== track.code) {
      const conflict = await trackRepo.findByCode(track.programmeId.toString(), dto.code);
      if (conflict) throw new Error(`Track code "${dto.code}" is already taken in this programme`);
    }

    return trackRepo.update(trackId, dto);
  }

  // ─────────────────────────────────────────────
  // DEACTIVATE / ACTIVATE — admin only
  // ─────────────────────────────────────────────
  async deactivateTrack(trackId: string) {
    const track = await trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');
    return trackRepo.setActive(trackId, false);
  }

  async activateTrack(trackId: string) {
    const track = await trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');
    return trackRepo.setActive(trackId, true);
  }

  // ─────────────────────────────────────────────
  // DELETE — admin only; guard against existing courses
  // ─────────────────────────────────────────────
  async deleteTrack(trackId: string) {
    const track = await trackRepo.findById(trackId);
    if (!track) throw new Error('Track not found');

    const courseCount = await Course.countDocuments({ trackId });
    if (courseCount > 0) {
      throw new Error(
        `Cannot delete: track has ${courseCount} course(s). Deactivate it instead.`,
      );
    }

    await trackRepo.delete(trackId);
    return { message: 'Track deleted successfully' };
  }
}