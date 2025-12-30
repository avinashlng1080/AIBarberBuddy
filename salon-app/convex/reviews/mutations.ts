import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    appointmentId: v.id("appointments"),
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    rating: v.number(),
    comment: v.optional(v.string()),
    photoIds: v.array(v.string()),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if review already exists
    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_appointment", (q) => q.eq("appointmentId", args.appointmentId))
      .first();

    if (existing) {
      throw new Error("Review already exists for this appointment");
    }

    // Validate rating
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    // Create review
    const reviewId = await ctx.db.insert("reviews", {
      userId: args.userId,
      appointmentId: args.appointmentId,
      stylistId: args.stylistId,
      serviceId: args.serviceId,
      rating: args.rating,
      comment: args.comment,
      photoIds: args.photoIds,
      isPublic: args.isPublic,
    });

    // Update stylist rating
    const stylist = await ctx.db.get(args.stylistId);
    if (stylist) {
      const totalRatings = stylist.rating * stylist.reviewCount + args.rating;
      const newReviewCount = stylist.reviewCount + 1;
      const newAverageRating = totalRatings / newReviewCount;

      await ctx.db.patch(args.stylistId, {
        rating: Math.round(newAverageRating * 10) / 10,
        reviewCount: newReviewCount,
      });
    }

    // Award points for review
    const user = await ctx.db.get(args.userId);
    if (user) {
      const pointsToAward = args.photoIds.length > 0 ? 30 : 15;

      await ctx.db.patch(args.userId, {
        loyaltyPoints: user.loyaltyPoints + pointsToAward,
      });

      await ctx.db.insert("pointsTransactions", {
        userId: args.userId,
        points: pointsToAward,
        type: "review_posted",
        description: args.photoIds.length > 0 ? "Review with photo" : "Review",
        referenceId: reviewId,
      });

      // Notify user
      await ctx.db.insert("notifications", {
        userId: args.userId,
        type: "points_earned",
        title: "Points Earned!",
        body: `You earned ${pointsToAward} points for your review!`,
        data: { points: pointsToAward },
        isRead: false,
        sentAt: Date.now(),
      });
    }

    return reviewId;
  },
});

export const addOwnerResponse = mutation({
  args: {
    reviewId: v.id("reviews"),
    response: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reviewId, {
      ownerResponse: args.response,
      ownerRespondedAt: Date.now(),
    });
  },
});

export const togglePublic = mutation({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, args) => {
    const review = await ctx.db.get(args.reviewId);
    if (!review) throw new Error("Review not found");

    await ctx.db.patch(args.reviewId, {
      isPublic: !review.isPublic,
    });
  },
});
