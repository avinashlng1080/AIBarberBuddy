import { query } from "../_generated/server";
import { v } from "convex/values";

export const getByStylist = query({
  args: {
    stylistId: v.id("stylists"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_stylist", (q) => q.eq("stylistId", args.stylistId))
      .filter((q) => q.eq(q.field("isPublic"), true))
      .order("desc")
      .take(args.limit ?? 20);

    const reviewsWithUsers = await Promise.all(
      reviews.map(async (review) => {
        const user = await ctx.db.get(review.userId);
        const service = await ctx.db.get(review.serviceId);
        return { ...review, user, service };
      })
    );

    return reviewsWithUsers;
  },
});

export const getByAppointment = query({
  args: { appointmentId: v.id("appointments") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_appointment", (q) => q.eq("appointmentId", args.appointmentId))
      .first();
  },
});

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    const reviewsWithDetails = await Promise.all(
      reviews.map(async (review) => {
        const [stylist, service] = await Promise.all([
          ctx.db.get(review.stylistId),
          ctx.db.get(review.serviceId),
        ]);

        let stylistUser = null;
        if (stylist) {
          stylistUser = await ctx.db.get(stylist.userId);
        }

        return {
          ...review,
          stylist: stylist ? { ...stylist, user: stylistUser } : null,
          service,
        };
      })
    );

    return reviewsWithDetails;
  },
});

export const getAverageRating = query({
  args: { stylistId: v.id("stylists") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_stylist", (q) => q.eq("stylistId", args.stylistId))
      .collect();

    if (reviews.length === 0) return { average: 0, count: 0 };

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return {
      average: Math.round((total / reviews.length) * 10) / 10,
      count: reviews.length,
    };
  },
});
