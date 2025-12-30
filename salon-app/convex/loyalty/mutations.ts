import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const redeemReward = mutation({
  args: {
    userId: v.id("users"),
    rewardId: v.id("rewards"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");

    const reward = await ctx.db.get(args.rewardId);
    if (!reward) throw new Error("Reward not found");

    if (!reward.isActive) throw new Error("Reward is no longer available");

    if (reward.expiresAt && reward.expiresAt < Date.now()) {
      throw new Error("Reward has expired");
    }

    if (reward.stockCount !== undefined && reward.stockCount <= 0) {
      throw new Error("Reward is out of stock");
    }

    if (user.loyaltyPoints < reward.pointsCost) {
      throw new Error("Not enough points");
    }

    // Deduct points
    await ctx.db.patch(args.userId, {
      loyaltyPoints: user.loyaltyPoints - reward.pointsCost,
    });

    // Record points transaction
    await ctx.db.insert("pointsTransactions", {
      userId: args.userId,
      points: -reward.pointsCost,
      type: "redemption",
      description: `Redeemed: ${reward.name}`,
      referenceId: args.rewardId,
    });

    // Update stock if applicable
    if (reward.stockCount !== undefined) {
      await ctx.db.patch(args.rewardId, {
        stockCount: reward.stockCount - 1,
      });
    }

    // Create user reward record
    const userRewardId = await ctx.db.insert("userRewards", {
      userId: args.userId,
      rewardId: args.rewardId,
      redeemedAt: Date.now(),
      status: "available",
    });

    // Create notification
    await ctx.db.insert("notifications", {
      userId: args.userId,
      type: "reward_available",
      title: "Reward Redeemed!",
      body: `You've successfully redeemed ${reward.name}`,
      data: { rewardId: args.rewardId, userRewardId },
      isRead: false,
      sentAt: Date.now(),
    });

    return userRewardId;
  },
});

export const useReward = mutation({
  args: {
    userRewardId: v.id("userRewards"),
    appointmentId: v.optional(v.id("appointments")),
  },
  handler: async (ctx, args) => {
    const userReward = await ctx.db.get(args.userRewardId);
    if (!userReward) throw new Error("User reward not found");

    if (userReward.status !== "available") {
      throw new Error("Reward is not available for use");
    }

    await ctx.db.patch(args.userRewardId, {
      status: "used",
      usedAt: Date.now(),
      appointmentId: args.appointmentId,
    });
  },
});

export const createReferral = mutation({
  args: {
    referrerId: v.id("users"),
    referredEmail: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if referral already exists
    const existing = await ctx.db
      .query("referrals")
      .withIndex("by_referred_email", (q) =>
        q.eq("referredEmail", args.referredEmail.toLowerCase())
      )
      .first();

    if (existing) {
      throw new Error("This email has already been referred");
    }

    // Check if email already has an account
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) =>
        q.eq("email", args.referredEmail.toLowerCase())
      )
      .first();

    if (existingUser) {
      throw new Error("This person already has an account");
    }

    return await ctx.db.insert("referrals", {
      referrerId: args.referrerId,
      referredEmail: args.referredEmail.toLowerCase(),
      status: "pending",
      referrerPointsAwarded: false,
      referredPointsAwarded: false,
    });
  },
});

export const completeReferral = mutation({
  args: {
    referredEmail: v.string(),
    referredUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const referral = await ctx.db
      .query("referrals")
      .withIndex("by_referred_email", (q) =>
        q.eq("referredEmail", args.referredEmail.toLowerCase())
      )
      .first();

    if (!referral) return;

    // Update referral status
    await ctx.db.patch(referral._id, {
      referredUserId: args.referredUserId,
      status: "signed_up",
    });
  },
});

export const awardReferralPoints = mutation({
  args: {
    referredUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    // Find the referral for this user
    const referrals = await ctx.db.query("referrals").collect();
    const referral = referrals.find(
      (r) => r.referredUserId === args.referredUserId
    );

    if (!referral) return;
    if (referral.referrerPointsAwarded) return;

    const referrer = await ctx.db.get(referral.referrerId);
    if (!referrer) return;

    // Award points to referrer
    await ctx.db.patch(referral.referrerId, {
      loyaltyPoints: referrer.loyaltyPoints + 200,
    });

    // Record transaction
    await ctx.db.insert("pointsTransactions", {
      userId: referral.referrerId,
      points: 200,
      type: "referral_bonus",
      description: "Referral bonus - friend completed first booking",
      referenceId: args.referredUserId,
    });

    // Award points to referred user
    const referredUser = await ctx.db.get(args.referredUserId);
    if (referredUser) {
      await ctx.db.patch(args.referredUserId, {
        loyaltyPoints: referredUser.loyaltyPoints + 100,
      });

      await ctx.db.insert("pointsTransactions", {
        userId: args.referredUserId,
        points: 100,
        type: "referral_bonus",
        description: "Welcome bonus - referred by friend",
      });
    }

    // Update referral status
    await ctx.db.patch(referral._id, {
      status: "completed",
      referrerPointsAwarded: true,
      referredPointsAwarded: true,
    });

    // Notify referrer
    await ctx.db.insert("notifications", {
      userId: referral.referrerId,
      type: "points_earned",
      title: "Referral Bonus!",
      body: "Your friend completed their first booking! You earned 200 points!",
      data: { points: 200 },
      isRead: false,
      sentAt: Date.now(),
    });
  },
});

export const awardBadge = mutation({
  args: {
    userId: v.id("users"),
    badgeId: v.id("badges"),
  },
  handler: async (ctx, args) => {
    // Check if already earned
    const existing = await ctx.db
      .query("userBadges")
      .withIndex("by_user_badge", (q) =>
        q.eq("userId", args.userId).eq("badgeId", args.badgeId)
      )
      .first();

    if (existing) return;

    const badge = await ctx.db.get(args.badgeId);
    if (!badge) throw new Error("Badge not found");

    // Award badge
    await ctx.db.insert("userBadges", {
      userId: args.userId,
      badgeId: args.badgeId,
      earnedAt: Date.now(),
    });

    // Award badge points
    if (badge.pointsValue > 0) {
      const user = await ctx.db.get(args.userId);
      if (user) {
        await ctx.db.patch(args.userId, {
          loyaltyPoints: user.loyaltyPoints + badge.pointsValue,
        });

        await ctx.db.insert("pointsTransactions", {
          userId: args.userId,
          points: badge.pointsValue,
          type: "tier_bonus",
          description: `Badge earned: ${badge.name}`,
          referenceId: args.badgeId,
        });
      }
    }

    // Notify user
    await ctx.db.insert("notifications", {
      userId: args.userId,
      type: "badge_earned",
      title: "New Badge Earned!",
      body: `You've earned the ${badge.name} badge!`,
      data: { badgeId: args.badgeId },
      isRead: false,
      sentAt: Date.now(),
    });
  },
});

// Admin mutations
export const createTier = mutation({
  args: {
    name: v.string(),
    nameFr: v.optional(v.string()),
    minPoints: v.number(),
    discountPercent: v.number(),
    benefits: v.array(v.string()),
    color: v.string(),
    iconUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tiers", args);
  },
});

export const createBadge = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    iconUrl: v.string(),
    criteria: v.any(),
    pointsValue: v.number(),
    isSecret: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("badges", args);
  },
});

export const createReward = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    pointsCost: v.number(),
    type: v.union(
      v.literal("discount_percent"),
      v.literal("discount_fixed"),
      v.literal("free_service"),
      v.literal("free_addon"),
      v.literal("product")
    ),
    value: v.any(),
    imageUrl: v.optional(v.string()),
    stockCount: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("rewards", {
      ...args,
      isActive: true,
    });
  },
});
