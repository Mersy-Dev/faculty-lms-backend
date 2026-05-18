/**
 * ─────────────────────────────────────────────────────────────────
 *  Faculty Management System — Master Seeder
 *  src/seeds/index.ts
 *
 *  npm run seed                        seed all (skip existing)
 *  npm run seed:fresh                  wipe everything + re-seed all
 *  npm run seed:clean                  wipe all seeded data
 *
 *  npm run seed:programmes             programmes + tracks only
 *  npm run seed:users                  users only
 *  npm run seed:courses                courses only
 *
 *  npm run seed:programmes:fresh       wipe + re-seed programmes & tracks
 *  npm run seed:users:fresh            wipe + re-seed users
 *  npm run seed:courses:fresh          wipe + re-seed courses
 *
 *  npm run seed:programmes:clean       wipe programmes & tracks only
 *  npm run seed:users:clean            wipe users only
 *  npm run seed:courses:clean          wipe courses only
 * ─────────────────────────────────────────────────────────────────
 *
 *  DEPENDENCY ORDER (must always run in this sequence):
 *    1. programmes  — creates Programme + Track documents
 *    2. users       — creates Admin / Faculty / Student users
 *                     (resolves programmeId + trackId from step 1)
 *    3. courses     — creates Courses with modules, sessions,
 *                     assessments, and auto-enrols students
 *                     (resolves programmeId + trackId + facultyId from steps 1–2)
 * ─────────────────────────────────────────────────────────────────
 */

import mongoose from 'mongoose';
import dotenv   from 'dotenv';
import path     from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { runProgrammeSeed } from './runners/programme.runner';
import { runUserSeed }      from './runners/user.runner';
import { runCourseSeed }    from './runners/course.runner';
// import { runAssignmentSeed } from './runners/assignment.runner';  // ← add when ready

// ─────────────────────────────────────────────────────────────────
// SEED REGISTRY
// Order is enforced — do not reorder these entries.
// ─────────────────────────────────────────────────────────────────
const SEEDS = [
  { name: 'programmes', fn: runProgrammeSeed },
  { name: 'users',      fn: runUserSeed      },
  { name: 'courses',    fn: runCourseSeed    },
  // { name: 'assignments', fn: runAssignmentSeed },
];

// ─────────────────────────────────────────────────────────────────
// LOGGER
// ─────────────────────────────────────────────────────────────────
const log = {
  info:    (msg: string) => console.log(`\x1b[36m  ℹ  ${msg}\x1b[0m`),
  success: (msg: string) => console.log(`\x1b[32m  ✔  ${msg}\x1b[0m`),
  warn:    (msg: string) => console.log(`\x1b[33m  ⚠  ${msg}\x1b[0m`),
  error:   (msg: string) => console.log(`\x1b[31m  ✖  ${msg}\x1b[0m`),
  divider: ()            => console.log(`\x1b[90m  ${'─'.repeat(54)}\x1b[0m`),
};

// ─────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────
async function main() {
  const args   = process.argv.slice(2);
  const mode   = (args[0] || 'seed') as 'seed' | 'fresh' | 'clean';
  const target = args[1] || 'all';

  console.log('\n\x1b[1m\x1b[35m╔══════════════════════════════════════════════╗');
  console.log('║    Faculty Management System — Seeder v2.0  ║');
  console.log('╚══════════════════════════════════════════════╝\x1b[0m\n');

  log.info(`Mode   : \x1b[1m${mode}\x1b[0m`);
  log.info(`Target : \x1b[1m${target}\x1b[0m`);
  log.info(`DB     : ${process.env.MONGODB_URI}`);
  log.divider();

  await mongoose.connect(process.env.MONGODB_URI!);
  log.success('MongoDB connected\n');

  // ── Resolve which seeds to run ──────────────────────────────
  const toRun = target === 'all'
    ? SEEDS
    : SEEDS.filter((s) => s.name === target);

  if (toRun.length === 0) {
    log.warn(
      `No seed found for "${target}". ` +
      `Available: ${SEEDS.map((s) => s.name).join(', ')}`,
    );
    process.exit(1);
  }

  // ── Warn if running a downstream seed without its dependencies ─
  if (target !== 'all') {
    const targetIdx = SEEDS.findIndex((s) => s.name === target);
    if (targetIdx > 0 && mode !== 'clean') {
      const deps = SEEDS.slice(0, targetIdx).map((s) => s.name).join(', ');
      log.warn(`"${target}" depends on: [${deps}] — make sure those are already seeded.`);
      log.divider();
    }
  }

  // ── Execute ─────────────────────────────────────────────────
  try {
    for (const seed of toRun) {
      log.info(`Running seed: \x1b[1m${seed.name}\x1b[0m`);
      await seed.fn(mode);
      log.divider();
    }
    log.success('All seeds completed\n');
  } catch (err: any) {
    log.error(`Seed failed: ${err.message}`);
    console.error(err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    log.success('MongoDB disconnected\n');
  }
}

main();