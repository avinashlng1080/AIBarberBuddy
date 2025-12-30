import { cronJobs } from "convex/server";
import { internal } from "../_generated/api";

const crons = cronJobs();

// Run every 15 minutes to check for appointment reminders
crons.interval(
  "check-appointment-reminders",
  { minutes: 15 },
  internal.crons.reminderFunctions.sendDueReminders
);

export default crons;
