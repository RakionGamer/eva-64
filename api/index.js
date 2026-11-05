// api/index.js
// Vercel Serverless Handler para EVA 64
import { app } from '../backend/server.js';
import { initDatabase } from '../backend/database/db.js';

let initialized = false;

export default async function handler(req, res) {
  if (!initialized) {
    await initDatabase();
    initialized = true;
  }
  return app(req, res);
}
