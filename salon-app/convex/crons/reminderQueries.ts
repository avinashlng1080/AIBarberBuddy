import { internalQuery } from "../_generated/server";
import { v } from "convex/values";

export const getAppointmentsNeedingReminder = internalQuery({
  args: {
    fromTime: v.number(),
    toTime: v.number(),
    reminderType: v.union(v.literal("24h"), v.literal("2h")),
  },
  handler: async (ctx, args) => {
    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_start_time", (q) =>
        q.gte("startTime", args.fromTime).lt("startTime", args.toTime)
      )
      .filter((q) =>
        q.and(
          q.or(
            q.eq(q.field("status"), "pending"),
            q.eq(q.field("status"), "confirmed")
          ),
          args.reminderType === "24h"
            ? q.eq(q.field("reminder24hSent"), false)
            : q.eq(q.field("reminder2hSent"), false)
        )
      )
      .collect();

    return appointments;
  },
});
