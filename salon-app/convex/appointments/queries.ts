import { query } from "../_generated/server";
import { v } from "convex/values";

export const getById = query({
  args: { appointmentId: v.id("appointments") },
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment) return null;

    const [user, stylist, service] = await Promise.all([
      ctx.db.get(appointment.userId),
      ctx.db.get(appointment.stylistId),
      ctx.db.get(appointment.serviceId),
    ]);

    if (!stylist) return null;
    const stylistUser = await ctx.db.get(stylist.userId);

    return {
      ...appointment,
      user,
      stylist: { ...stylist, user: stylistUser },
      service,
    };
  },
});

export const getByUser = query({
  args: {
    userId: v.id("users"),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("cancelled"),
        v.literal("no_show")
      )
    ),
  },
  handler: async (ctx, args) => {
    let appointments;

    if (args.status) {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_user_status", (q) =>
          q.eq("userId", args.userId).eq("status", args.status!)
        )
        .order("desc")
        .collect();
    } else {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .order("desc")
        .collect();
    }

    return Promise.all(
      appointments.map(async (apt) => {
        const [stylist, service] = await Promise.all([
          ctx.db.get(apt.stylistId),
          ctx.db.get(apt.serviceId),
        ]);

        const stylistUser = stylist ? await ctx.db.get(stylist.userId) : null;

        return {
          ...apt,
          stylist: stylist ? { ...stylist, user: stylistUser } : null,
          service,
        };
      })
    );
  },
});

export const getUpcoming = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const now = Date.now();

    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("startTime"), now),
          q.or(
            q.eq(q.field("status"), "pending"),
            q.eq(q.field("status"), "confirmed")
          )
        )
      )
      .order("asc")
      .take(5);

    return Promise.all(
      appointments.map(async (apt) => {
        const [stylist, service] = await Promise.all([
          ctx.db.get(apt.stylistId),
          ctx.db.get(apt.serviceId),
        ]);

        const stylistUser = stylist ? await ctx.db.get(stylist.userId) : null;

        return {
          ...apt,
          stylist: stylist ? { ...stylist, user: stylistUser } : null,
          service,
        };
      })
    );
  },
});

export const getByDateRange = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
    stylistId: v.optional(v.id("stylists")),
  },
  handler: async (ctx, args) => {
    let appointments;

    if (args.stylistId) {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_stylist_date", (q) =>
          q.eq("stylistId", args.stylistId!).gte("startTime", args.startDate)
        )
        .filter((q) => q.lt(q.field("startTime"), args.endDate))
        .collect();
    } else {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_start_time", (q) => q.gte("startTime", args.startDate))
        .filter((q) => q.lt(q.field("startTime"), args.endDate))
        .collect();
    }

    return Promise.all(
      appointments.map(async (apt) => {
        const [user, stylist, service] = await Promise.all([
          ctx.db.get(apt.userId),
          ctx.db.get(apt.stylistId),
          ctx.db.get(apt.serviceId),
        ]);

        const stylistUser = stylist ? await ctx.db.get(stylist.userId) : null;

        return {
          ...apt,
          user,
          stylist: stylist ? { ...stylist, user: stylistUser } : null,
          service,
        };
      })
    );
  },
});

export const getTodaysAppointments = query({
  args: { stylistId: v.optional(v.id("stylists")) },
  handler: async (ctx, args) => {
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;

    let appointments;

    if (args.stylistId) {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_stylist_date", (q) =>
          q.eq("stylistId", args.stylistId!).gte("startTime", startOfDay)
        )
        .filter((q) =>
          q.and(
            q.lt(q.field("startTime"), endOfDay),
            q.neq(q.field("status"), "cancelled")
          )
        )
        .collect();
    } else {
      appointments = await ctx.db
        .query("appointments")
        .withIndex("by_start_time", (q) => q.gte("startTime", startOfDay))
        .filter((q) =>
          q.and(
            q.lt(q.field("startTime"), endOfDay),
            q.neq(q.field("status"), "cancelled")
          )
        )
        .collect();
    }

    return Promise.all(
      appointments.map(async (apt) => {
        const [user, stylist, service] = await Promise.all([
          ctx.db.get(apt.userId),
          ctx.db.get(apt.stylistId),
          ctx.db.get(apt.serviceId),
        ]);

        const stylistUser = stylist ? await ctx.db.get(stylist.userId) : null;

        return {
          ...apt,
          user,
          stylist: stylist ? { ...stylist, user: stylistUser } : null,
          service,
        };
      })
    );
  },
});

export const getStats = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const startOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    ).getTime();

    const start = args.startDate ?? startOfMonth;
    const end = args.endDate ?? now;

    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_start_time", (q) => q.gte("startTime", start))
      .filter((q) => q.lt(q.field("startTime"), end))
      .collect();

    const completed = appointments.filter((a) => a.status === "completed");
    const cancelled = appointments.filter((a) => a.status === "cancelled");
    const pending = appointments.filter(
      (a) => a.status === "pending" || a.status === "confirmed"
    );

    const todayAppointments = appointments.filter(
      (a) => a.startTime >= startOfToday
    );

    const totalRevenue = completed.reduce((sum, a) => sum + a.price, 0);

    return {
      total: appointments.length,
      completed: completed.length,
      cancelled: cancelled.length,
      pending: pending.length,
      today: todayAppointments.length,
      totalRevenue,
      averageValue: completed.length > 0 ? totalRevenue / completed.length : 0,
    };
  },
});
