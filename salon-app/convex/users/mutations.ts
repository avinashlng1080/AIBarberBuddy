import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const createOrUpdate = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    phone: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existingUser) {
      // Update existing user
      await ctx.db.patch(existingUser._id, {
        email: args.email,
        firstName: args.firstName,
        lastName: args.lastName,
        phone: args.phone,
        avatarUrl: args.avatarUrl,
      });
      return existingUser._id;
    }

    // Create new user
    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      firstName: args.firstName,
      lastName: args.lastName,
      phone: args.phone,
      avatarUrl: args.avatarUrl,
      role: "client",
      loyaltyPoints: 0,
      currentStreak: 0,
      notificationPrefs: {
        appointments: true,
        promotions: true,
        rewards: true,
      },
    });
  },
});

export const updateProfile = mutation({
  args: {
    userId: v.id("users"),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phone: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    preferredStylistId: v.optional(v.id("stylists")),
  },
  handler: async (ctx, args) => {
    const { userId, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    await ctx.db.patch(userId, filteredUpdates);
  },
});

export const updateNotificationPrefs = mutation({
  args: {
    userId: v.id("users"),
    appointments: v.boolean(),
    promotions: v.boolean(),
    rewards: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      notificationPrefs: {
        appointments: args.appointments,
        promotions: args.promotions,
        rewards: args.rewards,
      },
    });
  },
});

export const updatePushToken = mutation({
  args: {
    userId: v.id("users"),
    pushToken: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      pushToken: args.pushToken,
    });
  },
});

export const updateRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("client"),
      v.literal("stylist"),
      v.literal("admin"),
      v.literal("owner")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      role: args.role,
    });
  },
});

export const addLoyaltyPoints = mutation({
  args: {
    userId: v.id("users"),
    points: v.number(),
    type: v.union(
      v.literal("booking_complete"),
      v.literal("review_posted"),
      v.literal("referral_bonus"),
      v.literal("early_bird"),
      v.literal("off_peak"),
      v.literal("streak_bonus"),
      v.literal("on_time_bonus"),
      v.literal("new_service_bonus"),
      v.literal("redemption"),
      v.literal("tier_bonus"),
      v.literal("manual_adjustment")
    ),
    description: v.optional(v.string()),
    referenceId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");

    // Update user points
    const newPoints = user.loyaltyPoints + args.points;
    await ctx.db.patch(args.userId, {
      loyaltyPoints: newPoints,
    });

    // Create points transaction record
    await ctx.db.insert("pointsTransactions", {
      userId: args.userId,
      points: args.points,
      type: args.type,
      description: args.description,
      referenceId: args.referenceId,
    });

    // Check for tier upgrade
    const tiers = await ctx.db.query("tiers").collect();
    const sortedTiers = tiers.sort((a, b) => b.minPoints - a.minPoints);
    const newTier = sortedTiers.find((tier) => newPoints >= tier.minPoints);

    if (newTier && (!user.tierId || user.tierId !== newTier._id)) {
      await ctx.db.patch(args.userId, {
        tierId: newTier._id,
      });

      // Create tier upgrade notification
      await ctx.db.insert("notifications", {
        userId: args.userId,
        type: "tier_upgrade",
        title: "Tier Upgrade! 🎉",
        body: `Congratulations! You've reached ${newTier.name} tier!`,
        data: { tierId: newTier._id },
        isRead: false,
        sentAt: Date.now(),
      });
    }

    return { newPoints, newTier };
  },
});
