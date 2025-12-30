import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuth } from "./useAuth";
import type { Id } from "../convex/_generated/dataModel";

export function useUser() {
  const { convexUser } = useAuth();

  const updateProfile = useMutation(api.users.mutations.updateProfile);
  const updateNotificationPrefs = useMutation(api.users.mutations.updateNotificationPrefs);
  const updatePushToken = useMutation(api.users.mutations.updatePushToken);

  const handleUpdateProfile = async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatarUrl?: string;
    preferredStylistId?: Id<"stylists">;
  }) => {
    if (!convexUser) throw new Error("User not found");
    await updateProfile({
      userId: convexUser._id,
      ...data,
    });
  };

  const handleUpdateNotificationPrefs = async (prefs: {
    appointments: boolean;
    promotions: boolean;
    rewards: boolean;
  }) => {
    if (!convexUser) throw new Error("User not found");
    await updateNotificationPrefs({
      userId: convexUser._id,
      ...prefs,
    });
  };

  const handleUpdatePushToken = async (pushToken: string) => {
    if (!convexUser) throw new Error("User not found");
    await updatePushToken({
      userId: convexUser._id,
      pushToken,
    });
  };

  return {
    user: convexUser,
    updateProfile: handleUpdateProfile,
    updateNotificationPrefs: handleUpdateNotificationPrefs,
    updatePushToken: handleUpdatePushToken,
  };
}

export function useUserById(userId: Id<"users"> | undefined) {
  return useQuery(
    api.users.queries.getById,
    userId ? { userId } : "skip"
  );
}

export function useUserWithStats(userId: Id<"users"> | undefined) {
  return useQuery(
    api.users.queries.getClientWithStats,
    userId ? { userId } : "skip"
  );
}
