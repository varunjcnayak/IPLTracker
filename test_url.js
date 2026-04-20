import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const SHEET_ID = process.env.VITE_SHEET_ID;
const LB_GID = process.env.VITE_LEADERBOARD_GID || '0';

/** Build the "published to web" CSV URL for a given tab GID */
function csvUrl(gid) {
  // Let's print both forms
  console.log('Without /e/:', `https://docs.google.com/spreadsheets/d/${SHEET_ID}/pub?output=csv&gid=${gid}`);
  console.log('With /e/:', `https://docs.google.com/spreadsheets/d/e/${SHEET_ID}/pub?output=csv&gid=${gid}`);
}

csvUrl(LB_GID);
