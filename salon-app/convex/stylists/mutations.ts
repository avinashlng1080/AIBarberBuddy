import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    bio: v.optional(v.string()),
    specialties: v.array(v.string()),
    workingHours: v.any(),
    commissionPercent: v.number(),
  },
  handler: async (ctx, args) => {
    // Update user role to stylist
    await ctx.db.patch(args.userId, { role: "stylist" });

    return await ctx.db.insert("stylists", {
      userId: args.userId,
      bio: args.bio,
      specialties: args.specialties,
      portfolioImages: [],
      rating: 0,
      reviewCount: 0,
      workingHours: args.workingHours,
      isActive: true,
      commissionPercent: args.commissionPercent,
    });
  },
});

export const update = mutation({
  args: {
    stylistId: v.id("stylists"),
    bio: v.optional(v.string()),
    specialties: v.optional(v.array(v.string())),
    workingHours: v.optional(v.any()),
    breakTimes: v.optional(v.any()),
    commissionPercent: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { stylistId, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    await ctx.db.patch(stylistId, filteredUpdates);
  },
});

export const addPortfolioImage = mutation({
  args: {
    stylistId: v.id("stylists"),
    imageUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) throw new Error("Stylist not found");

    await ctx.db.patch(args.stylistId, {
      portfolioImages: [...stylist.portfolioImages, args.imageUrl],
    });
  },
});

export const removePortfolioImage = mutation({
  args: {
    stylistId: v.id("stylists"),
    imageUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) throw new Error("Stylist not found");

    await ctx.db.patch(args.stylistId, {
      portfolioImages: stylist.portfolioImages.filter(
        (url) => url !== args.imageUrl
      ),
    });
  },
});

export const updateRating = mutation({
  args: {
    stylistId: v.id("stylists"),
    newRating: v.number(),
  },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) throw new Error("Stylist not found");

    // Calculate new average rating
    const totalRatings = stylist.rating * stylist.reviewCount + args.newRating;
    const newReviewCount = stylist.reviewCount + 1;
    const newAverageRating = totalRatings / newReviewCount;

    await ctx.db.patch(args.stylistId, {
      rating: Math.round(newAverageRating * 10) / 10,
      reviewCount: newReviewCount,
    });
  },
});

export const toggleActive = mutation({
  args: { stylistId: v.id("stylists") },
  handler: async (ctx, args) => {
    const stylist = await ctx.db.get(args.stylistId);
    if (!stylist) throw new Error("Stylist not found");

    await ctx.db.patch(args.stylistId, {
      isActive: !stylist.isActive,
    });
  },
});
