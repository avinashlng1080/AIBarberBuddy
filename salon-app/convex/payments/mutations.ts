import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    appointmentId: v.id("appointments"),
    userId: v.id("users"),
    orderId: v.string(),
    amount: v.number(),
    currency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("payments", {
      appointmentId: args.appointmentId,
      userId: args.userId,
      orderId: args.orderId,
      amount: args.amount,
      currency: args.currency || "MUR",
      status: "pending",
      provider: "mips",
      createdAt: Date.now(),
    });
  },
});

export const updateStatus = mutation({
  args: {
    orderId: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    transactionId: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_order_id", (q) => q.eq("orderId", args.orderId))
      .first();

    if (!payment) throw new Error("Payment not found");

    const updates: Record<string, unknown> = {
      status: args.status,
    };

    if (args.transactionId) {
      updates.transactionId = args.transactionId;
    }

    if (args.paymentMethod) {
      updates.paymentMethod = args.paymentMethod;
    }

    if (args.status === "completed") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(payment._id, updates);

    // Update appointment payment status
    const appointment = await ctx.db.get(payment.appointmentId);
    if (appointment) {
      const appointmentPaymentStatus =
        args.status === "completed"
          ? "paid"
          : args.status === "failed"
            ? "failed"
            : args.status === "refunded"
              ? "refunded"
              : "pending";

      await ctx.db.patch(payment.appointmentId, {
        paymentStatus: appointmentPaymentStatus,
        paymentId: payment._id,
        status: args.status === "completed" ? "confirmed" : appointment.status,
      });
    }

    return payment._id;
  },
});

export const refund = mutation({
  args: {
    paymentId: v.id("payments"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) throw new Error("Payment not found");

    if (payment.status !== "completed") {
      throw new Error("Can only refund completed payments");
    }

    await ctx.db.patch(args.paymentId, {
      status: "refunded",
    });

    // Update appointment
    await ctx.db.patch(payment.appointmentId, {
      paymentStatus: "refunded",
    });

    return true;
  },
});
