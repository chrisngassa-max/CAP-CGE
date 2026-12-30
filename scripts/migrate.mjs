import { readFile } from "node:fs/promises";
import { pool } from "../server/database.mjs";
if (!process.env.DATABASE_URL)
  throw Error("DATABASE_URL manquant. Aucune migration effectuée.");
await pool.query(
  await readFile("database/migrations/001_platform.sql", "utf8"),
);
await pool.end();
console.log("Migration additive terminée.");
