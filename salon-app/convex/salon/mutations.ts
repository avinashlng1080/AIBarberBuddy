import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const update = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // Check if user is admin/owner
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user || !["admin", "owner"].includes(user.role)) {
      throw new Error("Unauthorized: Admin access required");
    }

    // Get existing salon or create new
    const existingSalon = await ctx.db.query("salon").first();

    if (existingSalon) {
      await ctx.db.patch(existingSalon._id, {
        name: args.name,
        description: args.description,
        address: args.address,
        phone: args.phone,
        email: args.email,
        website: args.website,
        updatedAt: Date.now(),
      });
      return existingSalon._id;
    } else {
      return await ctx.db.insert("salon", {
        name: args.name,
        description: args.description,
        address: args.address,
        phone: args.phone,
        email: args.email,
        website: args.website,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

export const updateHours = mutation({
  args: {
    businessHours: v.any(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user || !["admin", "owner"].includes(user.role)) {
      throw new Error("Unauthorized: Admin access required");
    }

    const existingSalon = await ctx.db.query("salon").first();

    if (existingSalon) {
      await ctx.db.patch(existingSalon._id, {
        businessHours: args.businessHours,
        updatedAt: Date.now(),
      });
      return existingSalon._id;
    } else {
      return await ctx.db.insert("salon", {
        name: "Salon",
        businessHours: args.businessHours,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

export const updateNotificationSettings = mutation({
  args: {
    settings: v.any(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user || !["admin", "owner"].includes(user.role)) {
      throw new Error("Unauthorized: Admin access required");
    }

    const existingSalon = await ctx.db.query("salon").first();

    if (existingSalon) {
      await ctx.db.patch(existingSalon._id, {
        notificationSettings: args.settings,
        updatedAt: Date.now(),
      });
      return existingSalon._id;
    } else {
      return await ctx.db.insert("salon", {
        name: "Salon",
        notificationSettings: args.settings,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

export const updatePaymentSettings = mutation({
  args: {
    mipsEnabled: v.boolean(),
    cashEnabled: v.boolean(),
    mipsOutletId: v.optional(v.string()),
    mipsApiKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user || !["admin", "owner"].includes(user.role)) {
      throw new Error("Unauthorized: Admin access required");
    }

    const existingSalon = await ctx.db.query("salon").first();

    const paymentSettings = {
      mipsEnabled: args.mipsEnabled,
      cashEnabled: args.cashEnabled,
      mipsOutletId: args.mipsOutletId,
      mipsApiKey: args.mipsApiKey,
    };

    if (existingSalon) {
      await ctx.db.patch(existingSalon._id, {
        paymentSettings,
        updatedAt: Date.now(),
      });
      return existingSalon._id;
    } else {
      return await ctx.db.insert("salon", {
        name: "Salon",
        paymentSettings,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});
