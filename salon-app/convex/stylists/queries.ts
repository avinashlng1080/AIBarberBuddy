import { query } from "../_generated/server";
import { v } from "convex/values";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const stylists = await ctx.db
      .query("stylists")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    const stylistsWithUsers = await Promise.all(
      stylists.map(async (stylist) => {
        const user = await ctx.db.get(stylist.userId);
        return { ...stylist, user };
      })
    );

    return stylistsWithUsers.filter((s) => s.user !== null);
  },
});

export const getById = query({
  args: { stylistId: v.id("stylists") },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) return null;

    const user = await ctx.db.get(stylist.userId);
    if (!user) return null;

    // Get services
    const stylistServices = await ctx.db
      .query("stylistServices")
      .withIndex("by_stylist", (q) => q.eq("stylistId", args.stylistId))
      .filter((q) => q.eq(q.field("isOffered"), true))
      .collect();

    const services = await Promise.all(
      stylistServices.map(async (ss) => {
        const service = await ctx.db.get(ss.serviceId);
        if (!service) return null;
        return {
          ...service,
          price: ss.customPrice ?? service.basePrice,
          duration: ss.customDuration ?? service.duration,
        };
      })
    );

    // Get recent reviews
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_stylist", (q) => q.eq("stylistId", args.stylistId))
      .order("desc")
      .take(10);

    const reviewsWithUsers = await Promise.all(
      reviews.map(async (review) => {
        const reviewUser = await ctx.db.get(review.userId);
        return { ...review, user: reviewUser };
      })
    );

    return {
      ...stylist,
      user,
      services: services.filter(Boolean),
      reviews: reviewsWithUsers,
    };
  },
});

export const getByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("stylists")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
  },
});

export const getFeatured = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const stylists = await ctx.db
      .query("stylists")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Sort by rating
    const sorted = stylists.sort((a, b) => b.rating - a.rating);
    const featured = sorted.slice(0, args.limit ?? 5);

    const stylistsWithUsers = await Promise.all(
      featured.map(async (stylist) => {
        const user = await ctx.db.get(stylist.userId);
        return { ...stylist, user };
      })
    );

    return stylistsWithUsers.filter((s) => s.user !== null);
  },
});

export const getAvailability = query({
  args: {
    stylistId: v.id("stylists"),
    date: v.string(), // YYYY-MM-DD format
    serviceDuration: v.number(),
  },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) return [];

    // Parse the date
    const [year, month, day] = args.date.split("-").map(Number);
    const dayOfWeek = new Date(year, month - 1, day).toLocaleDateString(
      "en-US",
      { weekday: "long" }
    ).toLowerCase();

    const workingHours = stylist.workingHours?.[dayOfWeek];
    if (!workingHours?.enabled) return [];

    // Get appointments for that day
    const startOfDay = new Date(year, month - 1, day).getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;

    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_stylist_date", (q) =>
        q.eq("stylistId", args.stylistId).gte("startTime", startOfDay)
      )
      .filter((q) =>
        q.and(
          q.lt(q.field("startTime"), endOfDay),
          q.neq(q.field("status"), "cancelled")
        )
      )
      .collect();

    // Generate time slots
    const slots: { time: string; available: boolean; isOffPeak: boolean }[] = [];
    const [startHour, startMin] = workingHours.start.split(":").map(Number);
    const [endHour, endMin] = workingHours.end.split(":").map(Number);

    const slotDuration = 15; // 15-minute slots
    let currentTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    while (currentTime + args.serviceDuration <= endTime) {
      const hour = Math.floor(currentTime / 60);
      const min = currentTime % 60;
      const timeString = `${hour.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;

      const slotStart = startOfDay + currentTime * 60 * 1000;
      const slotEnd = slotStart + args.serviceDuration * 60 * 1000;

      // Check if slot conflicts with any appointment
      const hasConflict = appointments.some(
        (apt) => slotStart < apt.endTime && slotEnd > apt.startTime
      );

      // Check if it's off-peak (before 10 AM or after 4 PM)
      const isOffPeak = hour < 10 || hour >= 16;

      slots.push({
        time: timeString,
        available: !hasConflict,
        isOffPeak,
      });

      currentTime += slotDuration;
    }

    return slots;
  },
});
