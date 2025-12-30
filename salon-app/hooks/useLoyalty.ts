import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuth } from "./useAuth";
import type { Id } from "../convex/_generated/dataModel";

export function useLoyalty() {
  const { convexUser } = useAuth();

  const summary = useQuery(
    api.loyalty.queries.getLoyaltySummary,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const badges = useQuery(
    api.loyalty.queries.getUserBadges,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const pointsHistory = useQuery(
    api.loyalty.queries.getPointsHistory,
    convexUser ? { userId: convexUser._id, limit: 20 } : "skip"
  );

  const availableRewards = useQuery(api.loyalty.queries.getAvailableRewards);

  const userRewards = useQuery(
    api.loyalty.queries.getUserRewards,
    convexUser ? { userId: convexUser._id, status: "available" } : "skip"
  );

  const referrals = useQuery(
    api.loyalty.queries.getReferrals,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const redeemReward = useMutation(api.loyalty.mutations.redeemReward);
  const createReferral = useMutation(api.loyalty.mutations.createReferral);

  const handleRedeemReward = async (rewardId: Id<"rewards">) => {
    if (!convexUser) throw new Error("User not found");
    return await redeemReward({
      userId: convexUser._id,
      rewardId,
    });
  };

  const handleCreateReferral = async (email: string) => {
    if (!convexUser) throw new Error("User not found");
    return await createReferral({
      referrerId: convexUser._id,
      referredEmail: email,
    });
  };

  return {
    summary,
    badges,
    pointsHistory,
    availableRewards,
    userRewards,
    referrals,
    isLoading: summary === undefined,
    redeemReward: handleRedeemReward,
    createReferral: handleCreateReferral,
  };
}

export function useTiers() {
  return useQuery(api.loyalty.queries.getAllTiers);
}

export function useAllBadges() {
  return useQuery(api.loyalty.queries.getAllBadges, { includeSecret: false });
}
