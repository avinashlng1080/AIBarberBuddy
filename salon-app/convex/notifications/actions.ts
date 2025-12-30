"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";

interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: "default" | null;
  badge?: number;
  channelId?: string;
}

export const sendPushNotification = action({
  args: {
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    // Get user's push token
    const user = await ctx.runQuery(api.users.queries.getById, {
      userId: args.userId,
    });

    if (!user?.pushToken) {
      console.log("No push token found for user:", args.userId);
      return { success: false, error: "No push token" };
    }

    const message: ExpoPushMessage = {
      to: user.pushToken,
      title: args.title,
      body: args.body,
      data: args.data,
      sound: "default",
    };

    try {
      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}`,
        },
        body: JSON.stringify(message),
      });

      const result = await response.json();

      if (result.data?.status === "ok") {
        return { success: true };
      }

      return { success: false, error: result.data?.message || "Push failed" };
    } catch (error) {
      console.error("Push notification error:", error);
      return { success: false, error: "Network error" };
    }
  },
});

export const sendBulkPushNotifications = action({
  args: {
    userIds: v.array(v.id("users")),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const results = await Promise.all(
      args.userIds.map(async (userId) => {
        try {
          const result = await ctx.runAction(
            api.notifications.actions.sendPushNotification,
            {
              userId,
              title: args.title,
              body: args.body,
              data: args.data,
            }
          );
          return { userId, ...result };
        } catch (error) {
          return { userId, success: false, error: "Failed" };
        }
      })
    );

    return results;
  },
});

export const sendAppointmentReminder = action({
  args: {
    appointmentId: v.id("appointments"),
    reminderType: v.union(v.literal("24h"), v.literal("2h")),
  },
  handler: async (ctx, args) => {
    const appointment = await ctx.runQuery(api.appointments.queries.getById, {
      appointmentId: args.appointmentId,
    });

    if (!appointment) {
      return { success: false, error: "Appointment not found" };
    }

    const date = new Date(appointment.startTime);
    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const formattedDate = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    const timeUntil = args.reminderType === "24h" ? "tomorrow" : "in 2 hours";

    const title = "Appointment Reminder";
    const body = `Your appointment is ${timeUntil} at ${formattedTime} on ${formattedDate}`;

    // Send push notification
    await ctx.runAction(api.notifications.actions.sendPushNotification, {
      userId: appointment.userId,
      title,
      body,
      data: { appointmentId: args.appointmentId, type: "reminder" },
    });

    // Create in-app notification
    await ctx.runMutation(api.notifications.mutations.create, {
      userId: appointment.userId,
      type: "appointment_reminder",
      title,
      body,
      data: { appointmentId: args.appointmentId },
    });

    return { success: true };
  },
});
