import { Track } from '../../models/Track.model';
import { CreateTrackDto, UpdateTrackDto } from './tracks.schema';

export class TrackRepository {

  findByProgramme(programmeId: string) {
    return Track.find({ programmeId, isActive: true }).sort({ orderIndex: 1 }).lean();
  }

  findById(id: string) {
    return Track.findById(id).lean();
  }

  findByCode(programmeId: string, code: string) {
    return Track.findOne({ programmeId, code }).lean();
  }

  create(programmeId: string, dto: CreateTrackDto) {
    return Track.create({ ...dto, programmeId });
  }

  update(id: string, dto: UpdateTrackDto) {
    return Track.findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true }).lean();
  }

  setActive(id: string, isActive: boolean) {
    return Track.findByIdAndUpdate(id, { $set: { isActive } }, { new: true }).lean();
  }

  delete(id: string) {
    return Track.findByIdAndDelete(id);
  }
}