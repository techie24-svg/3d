// Creates tables and seeds placeholder products in Neon.
// Usage: npm run db:init  (reads DATABASE_URL from .env.local)
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = neon(url);

function statements(file) {
  return readFileSync(file, "utf8")
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

for (const file of ["db/schema.sql", "db/seed.sql"]) {
  for (const statement of statements(file)) {
    await sql.query(statement);
  }
  console.log(`Applied ${file}`);
}

console.log("Database ready.");
