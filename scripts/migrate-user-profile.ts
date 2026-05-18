/**
 * One-time migration — backfills new profile fields on all existing users
 * so they don't have undefined where the schema now expects defaults.
 *
 * Run with:
 *   npx ts-node scripts/migrate-user-profile.ts
 *
 * Safe to re-run: only updates documents missing the new fields.
 */

import mongoose from 'mongoose';
import 'dotenv/config';

const MONGO_URI =
  process.env.MONGODB_URI ?? process.env.DATABASE_URL ?? '';

async function migrate() {
  if (!MONGO_URI) throw new Error('MONGO_URI is not set in environment');

  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  const result = await mongoose.connection.collection('users').updateMany(
    {
      // Only touch documents that are missing at least one new field
      $or: [
        { bio:                     { $exists: false } },
        { website:                 { $exists: false } },
        { twitter:                 { $exists: false } },
        { github:                  { $exists: false } },
        { notificationPreferences: { $exists: false } },
        { twoFactorEnabled:        { $exists: false } },
        { sessions:                { $exists: false } },
        { loginHistory:            { $exists: false } },
      ],
    },
    {
      $set: {
        bio:              '',
        website:          '',
        twitter:          '',
        github:           '',
        twoFactorEnabled: false,
        sessions:         [],
        loginHistory:     [],
        notificationPreferences: {
          emailUpdates:   true,
          emailSecurity:  true,
          emailActivity:  false,
          emailMarketing: false,
        },
      },
    },
  );

  console.log(`✅ Done — ${result.modifiedCount} user(s) backfilled`);
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});