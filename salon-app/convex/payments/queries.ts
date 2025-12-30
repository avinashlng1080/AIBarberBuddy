import { query, internalQuery } from "../_generated/server";
import { v } from "convex/values";

export const getByAppointment = query({
  args: { appointmentId: v.id("appointments") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_appointment", (q) => q.eq("appointmentId", args.appointmentId))
      .first();
  },
});

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const getByOrderId = internalQuery({
  args: { orderId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_order_id", (q) => q.eq("orderId", args.orderId))
      .first();
  },
});

export const getRevenueStats = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const payments = await ctx.db
      .query("payments")
      .filter((q) =>
        q.and(
          q.eq(q.field("status"), "completed"),
          q.gte(q.field("createdAt"), args.startDate),
          q.lt(q.field("createdAt"), args.endDate)
        )
      )
      .collect();

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const transactionCount = payments.length;

    // Group by day
    const dailyRevenue: Record<string, number> = {};
    for (const payment of payments) {
      const date = new Date(payment.createdAt).toISOString().split("T")[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + payment.amount;
    }

    return {
      totalRevenue,
      transactionCount,
      averageTransaction: transactionCount > 0 ? totalRevenue / transactionCount : 0,
      dailyRevenue,
    };
  },
});
