import { Request, Response } from 'express';
import { TrackService } from './tracks.service';
import { CreateTrackSchema, UpdateTrackSchema } from './tracks.schema';

const trackService = new TrackService();

// GET /programmes/:programmeId/tracks
export const getTracks = async (req: Request, res: Response) => {
  try {
    const result = await trackService.getTracksByProgramme(req.params.programmeId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /programmes/:programmeId/tracks/:trackId
export const getTrackById = async (req: Request, res: Response) => {
  try {
    const result = await trackService.getTrackById(req.params.trackId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// POST /programmes/:programmeId/tracks
export const createTrack = async (req: Request, res: Response) => {
  try {
    const dto    = CreateTrackSchema.parse(req.body);
    const result = await trackService.createTrack(req.params.programmeId as string, dto);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /programmes/:programmeId/tracks/:trackId
export const updateTrack = async (req: Request, res: Response) => {
  try {
    const dto    = UpdateTrackSchema.parse(req.body);
    const result = await trackService.updateTrack(req.params.trackId as string, dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// PATCH /programmes/:programmeId/tracks/:trackId/deactivate
export const deactivateTrack = async (req: Request, res: Response) => {
  try {
    const result = await trackService.deactivateTrack(req.params.trackId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// PATCH /programmes/:programmeId/tracks/:trackId/activate
export const activateTrack = async (req: Request, res: Response) => {
  try {
    const result = await trackService.activateTrack(req.params.trackId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// DELETE /programmes/:programmeId/tracks/:trackId
export const deleteTrack = async (req: Request, res: Response) => {
  try {
    const result = await trackService.deleteTrack(req.params.trackId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};