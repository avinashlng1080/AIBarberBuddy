import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    name: v.string(),
    nameKreol: v.optional(v.string()),
    nameFr: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.union(
      v.literal("mens_haircut"),
      v.literal("womens_haircut"),
      v.literal("coloring"),
      v.literal("styling"),
      v.literal("treatment"),
      v.literal("beard"),
      v.literal("other")
    ),
    basePrice: v.number(),
    duration: v.number(),
    imageUrl: v.optional(v.string()),
    pointsEarned: v.number(),
    isOffPeakEligible: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("services", {
      ...args,
      isActive: true,
    });
  },
});

export const update = mutation({
  args: {
    serviceId: v.id("services"),
    name: v.optional(v.string()),
    nameKreol: v.optional(v.string()),
    nameFr: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("mens_haircut"),
        v.literal("womens_haircut"),
        v.literal("coloring"),
        v.literal("styling"),
        v.literal("treatment"),
        v.literal("beard"),
        v.literal("other")
      )
    ),
    basePrice: v.optional(v.number()),
    duration: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    pointsEarned: v.optional(v.number()),
    isOffPeakEligible: v.optional(v.boolean()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { serviceId, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    await ctx.db.patch(serviceId, filteredUpdates);
  },
});

export const toggleActive = mutation({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Service not found");

    await ctx.db.patch(args.serviceId, {
      isActive: !service.isActive,
    });
  },
});

export const setStylistService = mutation({
  args: {
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    customPrice: v.optional(v.number()),
    customDuration: v.optional(v.number()),
    isOffered: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if record exists
    const existing = await ctx.db
      .query("stylistServices")
      .withIndex("by_stylist_service", (q) =>
        q.eq("stylistId", args.stylistId).eq("serviceId", args.serviceId)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        customPrice: args.customPrice,
        customDuration: args.customDuration,
        isOffered: args.isOffered,
      });
      return existing._id;
    }

    return await ctx.db.insert("stylistServices", {
      stylistId: args.stylistId,
      serviceId: args.serviceId,
      customPrice: args.customPrice,
      customDuration: args.customDuration,
      isOffered: args.isOffered,
    });
  },
});
