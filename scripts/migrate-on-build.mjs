// Applies pending Prisma migrations to DATABASE_URL before the app is built.
// A migration failure is logged but does not prevent the application from deploying.
import { spawnSync } from "node:child_process";

const url = process.env.DATABASE_URL;
const isProduction = process.env.VERCEL_ENV === "production";

if (!url) {
  if (isProduction) {
    console.warn("DATABASE_URL is not set for this production build: skipping database migrations.");
  } else {
    console.warn("DATABASE_URL is not set: skipping database migrations.");
  }
} else {
  const host = url.match(/@([^/:?]+)/)?.[1] ?? "unknown host";
  console.log(`Applying database migrations to ${host}...`);

  try {
    const result = spawnSync("pnpm", ["exec", "prisma", "db", "migrate"], { stdio: "inherit", env: process.env });
    if (result.error) {
      console.warn("Database migration could not run; continuing build:", result.error);
    } else if (result.status !== 0) {
      console.warn(`Database migration failed (exit code ${result.status ?? "unknown"}); continuing build.`);
    }
  } catch (error) {
    console.warn("Database migration could not run; continuing build:", error);
  }
}
