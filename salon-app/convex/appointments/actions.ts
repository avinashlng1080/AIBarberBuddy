"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";

export const bookAppointment = action({
  args: {
    userId: v.id("users"),
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    startTime: v.number(),
    clientNotes: v.optional(v.string()),
    userRewardId: v.optional(v.id("userRewards")),
  },
  handler: async (ctx, args) => {
    // Get service details
    const service = await ctx.runQuery(api.services.queries.getById, {
      serviceId: args.serviceId,
    });

    if (!service) {
      throw new Error("Service not found");
    }

    // Get user for tier discount
    const user = await ctx.runQuery(api.users.queries.getById, {
      userId: args.userId,
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Calculate price
    let price = service.basePrice;
    let discountApplied = 0;
    let discountReason = "";

    // Apply tier discount
    if (user.tierId) {
      const tiers = await ctx.runQuery(api.loyalty.queries.getAllTiers, {});
      const userTier = tiers.find((t) => t._id === user.tierId);
      if (userTier && userTier.discountPercent > 0) {
        const tierDiscount = Math.floor(
          (price * userTier.discountPercent) / 100
        );
        discountApplied += tierDiscount;
        discountReason = `${userTier.name} tier discount`;
      }
    }

    // Apply reward discount if provided
    if (args.userRewardId) {
      const userReward = await ctx.runQuery(
        api.loyalty.queries.getUserRewardById,
        { userRewardId: args.userRewardId }
      );

      if (userReward && userReward.status === "available") {
        const reward = await ctx.runQuery(api.loyalty.queries.getRewardById, {
          rewardId: userReward.rewardId,
        });

        if (reward) {
          if (reward.type === "discount_percent") {
            const rewardDiscount = Math.floor(
              (price * (reward.value as number)) / 100
            );
            discountApplied += rewardDiscount;
            discountReason += discountReason
              ? ` + ${reward.name}`
              : reward.name;
          } else if (reward.type === "discount_fixed") {
            discountApplied += reward.value as number;
            discountReason += discountReason
              ? ` + ${reward.name}`
              : reward.name;
          }
        }
      }
    }

    const finalPrice = Math.max(0, price - discountApplied);
    const endTime = args.startTime + service.duration * 60 * 1000;

    // Check if off-peak
    const startHour = new Date(args.startTime).getHours();
    const wasOffPeak = startHour < 10 || startHour >= 16;

    // Create the appointment
    const appointmentId = await ctx.runMutation(
      api.appointments.mutations.create,
      {
        userId: args.userId,
        stylistId: args.stylistId,
        serviceId: args.serviceId,
        startTime: args.startTime,
        endTime,
        price: finalPrice,
        clientNotes: args.clientNotes,
        wasOffPeak,
        discountApplied: discountApplied > 0 ? discountApplied : undefined,
        discountReason: discountReason || undefined,
      }
    );

    // Mark reward as used if provided
    if (args.userRewardId) {
      await ctx.runMutation(api.loyalty.mutations.useReward, {
        userRewardId: args.userRewardId,
        appointmentId,
      });
    }

    return {
      appointmentId,
      price: finalPrice,
      originalPrice: price,
      discountApplied,
      discountReason,
    };
  },
});
