import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { env } from './config/env';

import authRoutes          from './modules/auth/auth.routes';
import usersRoutes         from './modules/users/users.routes';
import coursesRoutes       from './modules/courses/courses.routes';
import scheduleRoutes      from './modules/schedule/schedule.routes';
import assignmentsRoutes   from './modules/assignments/assignments.routes';
import submissionsRoutes   from './modules/submissions/submissions.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';
import programmesRoutes from './modules/programmes/programmes.routes';
import tracksRoutes        from './modules/tracks/tracks.routes';
import aiRouter from './modules/ai-tutor/ai-tutor.router';
import careerRouter from './modules/career/career.routes';


import path from 'path';


const app = express();

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads';


const corsOptions = {
  origin:         env.CLIENT_URL,
  credentials:    true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
};

app.use(helmet());
app.use(cors(corsOptions)); 
// app.options('/(.*)', cors(corsOptions));   // ← fixed wildcard

app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(
  '/uploads',
  express.static(path.resolve(UPLOAD_DIR), {
    maxAge: '7d',         // browser cache
    etag:   true,
    index:  false,        // don't list directory contents
  }),
);
 
app.use('/api/v1/auth',          authRoutes);
app.use('/api/v1/users',         usersRoutes);
app.use('/api/v1/courses',       coursesRoutes);
app.use('/api/v1/schedule',      scheduleRoutes);
app.use('/api/v1/assignments',   assignmentsRoutes);
app.use('/api/v1/submissions',   submissionsRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/programmes', programmesRoutes);
app.use('/api/v1/tracks', tracksRoutes);
app.use('/api/v1/ai', aiRouter);
app.use('/api/v1/career', careerRouter);


app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date() }));
app.use((_, res) => res.status(404).json({ success: false, message: 'Route not found' }));

export default app;