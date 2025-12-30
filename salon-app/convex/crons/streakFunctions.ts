import { internalMutation } from "../_generated/server";

export const resetInactiveStreaks = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
    const lastMonthStr = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

    // Get all users with streaks who didn't visit last month
    const users = await ctx.db.query("users").collect();

    let resetCount = 0;

    for (const user of users) {
      if (user.currentStreak > 0 && user.lastVisitMonth !== lastMonthStr) {
        await ctx.db.patch(user._id, {
          currentStreak: 0,
        });
        resetCount++;
      }
    }

    return { resetCount };
  },
});
