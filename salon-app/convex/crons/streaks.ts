import { cronJobs } from "convex/server";
import { internal } from "../_generated/api";

const crons = cronJobs();

// Run on the first day of each month to reset streaks for inactive users
crons.monthly(
  "reset-inactive-streaks",
  { day: 1, hourUTC: 0, minuteUTC: 0 },
  internal.crons.streakFunctions.resetInactiveStreaks
);

export default crons;
