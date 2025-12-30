import { query } from "../_generated/server";
import { v } from "convex/values";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("services")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

export const getById = query({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.serviceId);
  },
});

export const getByCategory = query({
  args: {
    category: v.union(
      v.literal("mens_haircut"),
      v.literal("womens_haircut"),
      v.literal("coloring"),
      v.literal("styling"),
      v.literal("treatment"),
      v.literal("beard"),
      v.literal("other")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("services")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db
      .query("services")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Get unique categories with counts
    const categoryMap = new Map<string, { category: string; count: number }>();

    for (const service of services) {
      const existing = categoryMap.get(service.category);
      if (existing) {
        existing.count++;
      } else {
        categoryMap.set(service.category, {
          category: service.category,
          count: 1,
        });
      }
    }

    return Array.from(categoryMap.values());
  },
});

export const getServicesByStylist = query({
  args: { stylistId: v.id("stylists") },
  handler: async (ctx, args) => {
    const stylistServices = await ctx.db
      .query("stylistServices")
      .withIndex("by_stylist", (q) => q.eq("stylistId", args.stylistId))
      .filter((q) => q.eq(q.field("isOffered"), true))
      .collect();

    const services = await Promise.all(
      stylistServices.map(async (ss) => {
        const service = await ctx.db.get(ss.serviceId);
        if (!service || !service.isActive) return null;

        return {
          ...service,
          price: ss.customPrice ?? service.basePrice,
          duration: ss.customDuration ?? service.duration,
        };
      })
    );

    return services.filter(Boolean);
  },
});

export const getStylistsForService = query({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    const stylistServices = await ctx.db
      .query("stylistServices")
      .withIndex("by_service", (q) => q.eq("serviceId", args.serviceId))
      .filter((q) => q.eq(q.field("isOffered"), true))
      .collect();

    const stylists = await Promise.all(
      stylistServices.map(async (ss) => {
        const stylist = await ctx.db.get(ss.stylistId);
        if (!stylist || !stylist.isActive) return null;

        const user = await ctx.db.get(stylist.userId);
        if (!user) return null;

        return {
          ...stylist,
          user,
          customPrice: ss.customPrice,
          customDuration: ss.customDuration,
        };
      })
    );

    return stylists.filter(Boolean);
  },
});
