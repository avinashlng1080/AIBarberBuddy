import { query } from "../_generated/server";
import { v } from "convex/values";

export const getAllTiers = query({
  args: {},
  handler: async (ctx) => {
    const tiers = await ctx.db.query("tiers").collect();
    return tiers.sort((a, b) => a.minPoints - b.minPoints);
  },
});

export const getUserTier = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user || !user.tierId) return null;
    return await ctx.db.get(user.tierId);
  },
});

export const getPointsHistory = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const transactions = await ctx.db
      .query("pointsTransactions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 50);

    return transactions;
  },
});

export const getUserBadges = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const userBadges = await ctx.db
      .query("userBadges")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const badges = await Promise.all(
      userBadges.map(async (ub) => {
        const badge = await ctx.db.get(ub.badgeId);
        return badge ? { ...badge, earnedAt: ub.earnedAt } : null;
      })
    );

    return badges.filter(Boolean);
  },
});

export const getAllBadges = query({
  args: { includeSecret: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const badges = await ctx.db.query("badges").collect();

    if (args.includeSecret) {
      return badges;
    }

    return badges.filter((b) => !b.isSecret);
  },
});

export const getAvailableRewards = query({
  args: {},
  handler: async (ctx) => {
    const rewards = await ctx.db
      .query("rewards")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    return rewards.filter((r) => {
      if (r.expiresAt && r.expiresAt < Date.now()) return false;
      if (r.stockCount !== undefined && r.stockCount <= 0) return false;
      return true;
    });
  },
});

export const getRewardById = query({
  args: { rewardId: v.id("rewards") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.rewardId);
  },
});

export const getUserRewards = query({
  args: {
    userId: v.id("users"),
    status: v.optional(
      v.union(v.literal("available"), v.literal("used"), v.literal("expired"))
    ),
  },
  handler: async (ctx, args) => {
    let userRewards;

    if (args.status) {
      userRewards = await ctx.db
        .query("userRewards")
        .withIndex("by_user_status", (q) =>
          q.eq("userId", args.userId).eq("status", args.status!)
        )
        .collect();
    } else {
      userRewards = await ctx.db
        .query("userRewards")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect();
    }

    const rewardsWithDetails = await Promise.all(
      userRewards.map(async (ur) => {
        const reward = await ctx.db.get(ur.rewardId);
        return { ...ur, reward };
      })
    );

    return rewardsWithDetails.filter((r) => r.reward !== null);
  },
});

export const getUserRewardById = query({
  args: { userRewardId: v.id("userRewards") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userRewardId);
  },
});

export const getReferrals = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const referrals = await ctx.db
      .query("referrals")
      .withIndex("by_referrer", (q) => q.eq("referrerId", args.userId))
      .collect();

    return referrals;
  },
});

export const getLoyaltySummary = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Get tier
    const tier = user.tierId ? await ctx.db.get(user.tierId) : null;

    // Get all tiers for progress calculation
    const allTiers = await ctx.db.query("tiers").collect();
    const sortedTiers = allTiers.sort((a, b) => a.minPoints - b.minPoints);

    // Find next tier
    const currentTierIndex = tier
      ? sortedTiers.findIndex((t) => t._id === tier._id)
      : -1;
    const nextTier =
      currentTierIndex < sortedTiers.length - 1
        ? sortedTiers[currentTierIndex + 1]
        : null;

    // Get badge count
    const userBadges = await ctx.db
      .query("userBadges")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Get available rewards count
    const userRewards = await ctx.db
      .query("userRewards")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", args.userId).eq("status", "available")
      )
      .collect();

    // Get referral stats
    const referrals = await ctx.db
      .query("referrals")
      .withIndex("by_referrer", (q) => q.eq("referrerId", args.userId))
      .collect();

    const completedReferrals = referrals.filter(
      (r) => r.status === "completed"
    );

    return {
      points: user.loyaltyPoints,
      tier,
      nextTier,
      pointsToNextTier: nextTier ? nextTier.minPoints - user.loyaltyPoints : 0,
      currentStreak: user.currentStreak,
      badgeCount: userBadges.length,
      availableRewardsCount: userRewards.length,
      totalReferrals: referrals.length,
      completedReferrals: completedReferrals.length,
    };
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    // Get all users with loyalty points
    const users = await ctx.db.query("users").collect();
    const activeMembers = users.filter((u) => u.loyaltyPoints > 0).length;

    // Get total points issued
    const pointsTransactions = await ctx.db
      .query("pointsTransactions")
      .collect();
    const totalPointsIssued = pointsTransactions
      .filter((t) => t.points > 0)
      .reduce((sum, t) => sum + t.points, 0);

    // Get tier counts
    const tiers = await ctx.db.query("tiers").collect();
    const tierCounts: Record<string, number> = {};

    for (const tier of tiers) {
      const count = users.filter(
        (u) => u.tierId && u.tierId.toString() === tier._id.toString()
      ).length;
      tierCounts[tier._id] = count;
    }

    return {
      activeMembers,
      totalPointsIssued,
      tierCounts,
    };
  },
});
