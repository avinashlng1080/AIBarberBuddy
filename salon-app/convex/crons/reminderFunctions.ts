"use node";

import { internalAction, internalMutation } from "../_generated/server";
import { api, internal } from "../_generated/api";

export const sendDueReminders = internalAction({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const twentyFourHoursFromNow = now + 24 * 60 * 60 * 1000;
    const twoHoursFromNow = now + 2 * 60 * 60 * 1000;

    // Get appointments needing 24h reminder
    const appointments24h = await ctx.runQuery(
      internal.crons.reminderQueries.getAppointmentsNeedingReminder,
      {
        fromTime: twentyFourHoursFromNow - 15 * 60 * 1000, // 15 min window
        toTime: twentyFourHoursFromNow + 15 * 60 * 1000,
        reminderType: "24h",
      }
    );

    // Get appointments needing 2h reminder
    const appointments2h = await ctx.runQuery(
      internal.crons.reminderQueries.getAppointmentsNeedingReminder,
      {
        fromTime: twoHoursFromNow - 15 * 60 * 1000,
        toTime: twoHoursFromNow + 15 * 60 * 1000,
        reminderType: "2h",
      }
    );

    // Send 24h reminders
    for (const appointment of appointments24h) {
      try {
        await ctx.runAction(api.notifications.actions.sendAppointmentReminder, {
          appointmentId: appointment._id,
          reminderType: "24h",
        });

        await ctx.runMutation(internal.crons.reminderMutations.markReminderSent, {
          appointmentId: appointment._id,
          reminderType: "24h",
        });
      } catch (error) {
        console.error("Failed to send 24h reminder:", appointment._id, error);
      }
    }

    // Send 2h reminders
    for (const appointment of appointments2h) {
      try {
        await ctx.runAction(api.notifications.actions.sendAppointmentReminder, {
          appointmentId: appointment._id,
          reminderType: "2h",
        });

        await ctx.runMutation(internal.crons.reminderMutations.markReminderSent, {
          appointmentId: appointment._id,
          reminderType: "2h",
        });
      } catch (error) {
        console.error("Failed to send 2h reminder:", appointment._id, error);
      }
    }

    return {
      sent24h: appointments24h.length,
      sent2h: appointments2h.length,
    };
  },
});

export const markReminderSent = internalMutation({
  args: {
    appointmentId: internal.appointments.queries.getById.args.appointmentId,
    reminderType: internalAction.args?.reminderType || {},
  },
  handler: async (ctx, args) => {
    const update =
      args.reminderType === "24h"
        ? { reminder24hSent: true }
        : { reminder2hSent: true };

    await ctx.db.patch(args.appointmentId, update);
  },
});
