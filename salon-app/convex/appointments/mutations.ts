import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    stylistId: v.id("stylists"),
    serviceId: v.id("services"),
    startTime: v.number(),
    endTime: v.number(),
    price: v.number(),
    clientNotes: v.optional(v.string()),
    wasOffPeak: v.boolean(),
    discountApplied: v.optional(v.number()),
    discountReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check for conflicts
    const conflicts = await ctx.db
      .query("appointments")
      .withIndex("by_stylist_date", (q) =>
        q.eq("stylistId", args.stylistId).gte("startTime", args.startTime - 60 * 60 * 1000)
      )
      .filter((q) =>
        q.and(
          q.neq(q.field("status"), "cancelled"),
          q.lt(q.field("startTime"), args.endTime),
          q.gt(q.field("endTime"), args.startTime)
        )
      )
      .collect();

    if (conflicts.length > 0) {
      throw new Error("Time slot is no longer available");
    }

    // Get service for points
    const service = await ctx.db.get(args.serviceId);

    const appointmentId = await ctx.db.insert("appointments", {
      userId: args.userId,
      stylistId: args.stylistId,
      serviceId: args.serviceId,
      startTime: args.startTime,
      endTime: args.endTime,
      status: "pending",
      price: args.price,
      discountApplied: args.discountApplied,
      discountReason: args.discountReason,
      clientNotes: args.clientNotes,
      paymentStatus: "pending",
      pointsEarned: service?.pointsEarned ?? 50,
      wasOffPeak: args.wasOffPeak,
      reminder24hSent: false,
      reminder2hSent: false,
    });

    // Create notification for the client
    await ctx.db.insert("notifications", {
      userId: args.userId,
      type: "appointment_confirmed",
      title: "Appointment Booked",
      body: "Your appointment has been successfully booked!",
      data: { appointmentId },
      isRead: false,
      sentAt: Date.now(),
    });

    return appointmentId;
  },
});

export const updateStatus = mutation({
  args: {
    appointmentId: v.id("appointments"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("no_show")
    ),
    stylistNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    const updates: Record<string, unknown> = {
      status: args.status,
    };

    if (args.stylistNotes !== undefined) {
      updates.stylistNotes = args.stylistNotes;
    }

    await ctx.db.patch(args.appointmentId, updates);

    // Handle completion - award points
    if (args.status === "completed" && appointment.status !== "completed") {
      const user = await ctx.db.get(appointment.userId);
      if (user) {
        let totalPoints = appointment.pointsEarned ?? 50;

        // Award off-peak bonus
        if (appointment.wasOffPeak) {
          totalPoints += 40;
        }

        // Update user points
        const newPoints = user.loyaltyPoints + totalPoints;
        await ctx.db.patch(appointment.userId, {
          loyaltyPoints: newPoints,
        });

        // Record transaction
        await ctx.db.insert("pointsTransactions", {
          userId: appointment.userId,
          points: totalPoints,
          type: "booking_complete",
          description: `Appointment completed`,
          referenceId: args.appointmentId,
        });

        // Create notification
        await ctx.db.insert("notifications", {
          userId: appointment.userId,
          type: "points_earned",
          title: "Points Earned!",
          body: `You earned ${totalPoints} points for your appointment!`,
          data: { points: totalPoints, appointmentId: args.appointmentId },
          isRead: false,
          sentAt: Date.now(),
        });
      }
    }

    // Handle cancellation notification
    if (args.status === "cancelled") {
      await ctx.db.insert("notifications", {
        userId: appointment.userId,
        type: "appointment_cancelled",
        title: "Appointment Cancelled",
        body: "Your appointment has been cancelled.",
        data: { appointmentId: args.appointmentId },
        isRead: false,
        sentAt: Date.now(),
      });
    }
  },
});

export const updatePaymentStatus = mutation({
  args: {
    appointmentId: v.id("appointments"),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("refunded"),
      v.literal("failed")
    ),
    paymentId: v.optional(v.id("payments")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.appointmentId, {
      paymentStatus: args.paymentStatus,
      paymentId: args.paymentId,
    });

    // If paid, confirm the appointment
    if (args.paymentStatus === "paid") {
      await ctx.db.patch(args.appointmentId, {
        status: "confirmed",
      });
    }
  },
});

export const cancel = mutation({
  args: {
    appointmentId: v.id("appointments"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    // Check cancellation deadline (24 hours before)
    const hoursUntilAppointment =
      (appointment.startTime - Date.now()) / (1000 * 60 * 60);

    if (hoursUntilAppointment < 24) {
      throw new Error(
        "Cannot cancel appointment less than 24 hours before scheduled time"
      );
    }

    await ctx.db.patch(args.appointmentId, {
      status: "cancelled",
      stylistNotes: args.reason,
    });

    // Create notification
    await ctx.db.insert("notifications", {
      userId: appointment.userId,
      type: "appointment_cancelled",
      title: "Appointment Cancelled",
      body: "Your appointment has been cancelled.",
      data: { appointmentId: args.appointmentId },
      isRead: false,
      sentAt: Date.now(),
    });
  },
});

export const reschedule = mutation({
  args: {
    appointmentId: v.id("appointments"),
    newStartTime: v.number(),
    newEndTime: v.number(),
  },
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    // Check for conflicts with new time
    const conflicts = await ctx.db
      .query("appointments")
      .withIndex("by_stylist_date", (q) =>
        q
          .eq("stylistId", appointment.stylistId)
          .gte("startTime", args.newStartTime - 60 * 60 * 1000)
      )
      .filter((q) =>
        q.and(
          q.neq(q.field("_id"), args.appointmentId),
          q.neq(q.field("status"), "cancelled"),
          q.lt(q.field("startTime"), args.newEndTime),
          q.gt(q.field("endTime"), args.newStartTime)
        )
      )
      .collect();

    if (conflicts.length > 0) {
      throw new Error("New time slot is not available");
    }

    // Check if new time is off-peak
    const newHour = new Date(args.newStartTime).getHours();
    const wasOffPeak = newHour < 10 || newHour >= 16;

    await ctx.db.patch(args.appointmentId, {
      startTime: args.newStartTime,
      endTime: args.newEndTime,
      wasOffPeak,
      reminder24hSent: false,
      reminder2hSent: false,
    });
  },
});

export const addTip = mutation({
  args: {
    appointmentId: v.id("appointments"),
    tipAmount: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.appointmentId, {
      tipAmount: args.tipAmount,
    });
  },
});

export const markOnTime = mutation({
  args: {
    appointmentId: v.id("appointments"),
    wasOnTime: v.boolean(),
  },
  handler: async (ctx, args) => {
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    await ctx.db.patch(args.appointmentId, {
      wasOnTime: args.wasOnTime,
    });

    // Award on-time bonus points
    if (args.wasOnTime) {
      const user = await ctx.db.get(appointment.userId);
      if (user) {
        const bonusPoints = 20;
        await ctx.db.patch(appointment.userId, {
          loyaltyPoints: user.loyaltyPoints + bonusPoints,
        });

        await ctx.db.insert("pointsTransactions", {
          userId: appointment.userId,
          points: bonusPoints,
          type: "on_time_bonus",
          description: "On-time arrival bonus",
          referenceId: args.appointmentId,
        });
      }
    }
  },
});
