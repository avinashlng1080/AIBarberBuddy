import { query } from "../_generated/server";
import { v } from "convex/values";

export const get = query({
  args: {},
  handler: async (ctx) => {
    // Get the first (and only) salon record
    const salon = await ctx.db.query("salon").first();
    return salon;
  },
});

export const getPublic = query({
  args: {},
  handler: async (ctx) => {
    const salon = await ctx.db.query("salon").first();

    if (!salon) return null;

    // Return only public information
    return {
      name: salon.name,
      description: salon.description,
      address: salon.address,
      phone: salon.phone,
      email: salon.email,
      website: salon.website,
      businessHours: salon.businessHours,
    };
  },
});
