import { internalMutation, internalQuery } from "../_generated/server";
import { v } from "convex/values";

// Points calculation engine

export const calculateBookingPoints = internalQuery({
  args: {
    userId: v.id("users"),
    serviceId: v.id("services"),
    wasOffPeak: v.boolean(),
    wasOnTime: v.boolean(),
  },
  handler: async (ctx, args) => {
    let totalPoints = 0;
    const breakdown: { type: string; points: number }[] = [];

    // Get service points
    const service = await ctx.db.get(args.serviceId);
    if (service) {
      totalPoints += service.pointsEarned;
      breakdown.push({ type: "booking_complete", points: service.pointsEarned });
    }

    // Off-peak bonus
    if (args.wasOffPeak) {
      totalPoints += 40;
      breakdown.push({ type: "off_peak", points: 40 });
    }

    // On-time bonus
    if (args.wasOnTime) {
      totalPoints += 20;
      breakdown.push({ type: "on_time_bonus", points: 20 });
    }

    // Check if this is a new service for the user
    const previousBookings = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect();

    const previousServiceIds = new Set(
      previousBookings.map((b) => b.serviceId)
    );

    if (!previousServiceIds.has(args.serviceId)) {
      totalPoints += 75;
      breakdown.push({ type: "new_service_bonus", points: 75 });
    }

    return { totalPoints, breakdown };
  },
});

export const checkBadgeEligibility = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const earnedBadges: string[] = [];

    // Get user's existing badges
    const userBadges = await ctx.db
      .query("userBadges")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    const earnedBadgeIds = new Set(userBadges.map((ub) => ub.badgeId));

    // Get all badges
    const allBadges = await ctx.db.query("badges").collect();

    // Get user's completed appointments
    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect();

    // Get user's referrals
    const referrals = await ctx.db
      .query("referrals")
      .withIndex("by_referrer", (q) => q.eq("referrerId", args.userId))
      .collect();
    const completedReferrals = referrals.filter(
      (r) => r.status === "completed"
    );

    // Get user's reviews
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    const reviewsWithPhotos = reviews.filter((r) => r.photoIds.length > 0);

    // Check each badge criteria
    for (const badge of allBadges) {
      if (earnedBadgeIds.has(badge._id)) continue;

      const criteria = badge.criteria as {
        type: string;
        count: number;
      };

      let eligible = false;

      switch (criteria.type) {
        case "off_peak_bookings": {
          const offPeakCount = appointments.filter((a) => a.wasOffPeak).length;
          eligible = offPeakCount >= criteria.count;
          break;
        }

        case "unique_services": {
          const uniqueServices = new Set(appointments.map((a) => a.serviceId));
          eligible = uniqueServices.size >= criteria.count;
          break;
        }

        case "streak_months": {
          const user = await ctx.db.get(args.userId);
          eligible = (user?.currentStreak ?? 0) >= criteria.count;
          break;
        }

        case "referrals":
          eligible = completedReferrals.length >= criteria.count;
          break;

        case "reviews_with_photo":
          eligible = reviewsWithPhotos.length >= criteria.count;
          break;

        case "total_bookings":
          eligible = appointments.length >= criteria.count;
          break;

        case "total_spend": {
          const totalSpend = appointments.reduce((sum, a) => sum + a.price, 0);
          eligible = totalSpend >= criteria.count;
          break;
        }
      }

      if (eligible) {
        earnedBadges.push(badge._id);
      }
    }

    return earnedBadges;
  },
});

export const updateMonthlyStreak = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return;

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    if (user.lastVisitMonth === currentMonth) {
      // Already visited this month
      return;
    }

    // Check if last visit was previous month (continuing streak)
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
    const lastMonthStr = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

    let newStreak = 1;
    if (user.lastVisitMonth === lastMonthStr) {
      newStreak = user.currentStreak + 1;

      // Award streak bonus points
      if (newStreak > 1) {
        await ctx.db.patch(args.userId, {
          loyaltyPoints: user.loyaltyPoints + 100,
        });

        await ctx.db.insert("pointsTransactions", {
          userId: args.userId,
          points: 100,
          type: "streak_bonus",
          description: `${newStreak} month streak bonus`,
        });

        await ctx.db.insert("notifications", {
          userId: args.userId,
          type: "points_earned",
          title: "Streak Bonus!",
          body: `You're on a ${newStreak} month streak! +100 points!`,
          data: { points: 100, streak: newStreak },
          isRead: false,
          sentAt: Date.now(),
        });
      }
    }

    await ctx.db.patch(args.userId, {
      currentStreak: newStreak,
      lastVisitMonth: currentMonth,
    });
  },
});
