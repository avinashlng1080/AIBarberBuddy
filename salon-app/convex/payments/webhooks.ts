"use node";

import { httpAction } from "../_generated/server";
import { api, internal } from "../_generated/api";

export const mipsCallback = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const encryptedData = url.searchParams.get("data");

  if (!encryptedData) {
    return new Response("Missing data parameter", { status: 400 });
  }

  try {
    // Decrypt the callback data
    const result = await ctx.runAction(api.payments.mips.decryptPaymentCallback, {
      encryptedData,
    });

    if (!result.success || !result.decryptedData) {
      console.error("Failed to decrypt payment callback:", result.error);
      return new Response("Decryption failed", { status: 400 });
    }

    const paymentData = result.decryptedData;

    // Update payment status
    const status =
      paymentData.payment_status === "success" ? "completed" : "failed";

    await ctx.runMutation(api.payments.mutations.updateStatus, {
      orderId: paymentData.id_order,
      status,
      transactionId: paymentData.transaction_id,
      paymentMethod: paymentData.payment_method,
    });

    // If payment succeeded, check for referral bonus
    if (status === "completed") {
      const payment = await ctx.runQuery(internal.payments.queries.getByOrderId, {
        orderId: paymentData.id_order,
      });

      if (payment) {
        // Check if this is the user's first booking for referral points
        const appointments = await ctx.runQuery(
          internal.appointments.queries.getCompletedCountByUser,
          { userId: payment.userId }
        );

        if (appointments === 1) {
          await ctx.runMutation(api.loyalty.mutations.awardReferralPoints, {
            referredUserId: payment.userId,
          });
        }
      }
    }

    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("Payment callback error:", error);
    return new Response("Internal error", { status: 500 });
  }
});
