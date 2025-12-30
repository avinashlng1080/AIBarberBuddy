"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";

export const createPaymentZone = action({
  args: {
    orderId: v.string(),
    amount: v.number(),
    currency: v.optional(v.string()),
    redirectUrl: v.string(),
    language: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const basicAuth = Buffer.from(
      `${process.env.MIPS_BASIC_AUTH_USER}:${process.env.MIPS_BASIC_AUTH_PASS}`
    ).toString("base64");

    const payload = {
      authentify: {
        id_merchant: process.env.MIPS_ID_MERCHANT,
        id_entity: process.env.MIPS_ID_ENTITY,
        id_operator: process.env.MIPS_ID_OPERATOR,
        operator_password: process.env.MIPS_OPERATOR_PASSWORD,
      },
      order: {
        id_order: args.orderId,
        currency: args.currency || "MUR",
        amount: args.amount,
      },
      iframe_behavior: {
        height: 500,
        width: 350,
        custom_redirection_url: args.redirectUrl,
        language: args.language || "EN",
      },
      touchpoint: "native_app",
      request_mode: "simple",
    };

    const response = await fetch("https://api.mips.mu/api/load_payment_zone", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${basicAuth}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (data.answer?.operation_status === "success") {
      return { success: true, paymentZoneHtml: data.answer.payment_zone_data };
    }

    return { success: false, error: data.original_message || "Payment failed" };
  },
});

export const decryptPaymentCallback = action({
  args: { encryptedData: v.string() },
  handler: async (ctx, args) => {
    const basicAuth = Buffer.from(
      `${process.env.MIPS_BASIC_AUTH_USER}:${process.env.MIPS_BASIC_AUTH_PASS}`
    ).toString("base64");

    const payload = {
      authentify: {
        id_merchant: process.env.MIPS_ID_MERCHANT,
        id_entity: process.env.MIPS_ID_ENTITY,
        id_operator: process.env.MIPS_ID_OPERATOR,
        operator_password: process.env.MIPS_OPERATOR_PASSWORD,
      },
      salt: process.env.MIPS_SALT,
      cipher_key: process.env.MIPS_CIPHER_KEY,
      received_crypted_data: args.encryptedData,
    };

    const response = await fetch("https://api.mips.mu/api/decrypt_imn_data", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${basicAuth}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (data.answer?.operation_status === "success") {
      return {
        success: true,
        decryptedData: data.answer.decrypted_data,
      };
    }

    return { success: false, error: data.original_message };
  },
});
