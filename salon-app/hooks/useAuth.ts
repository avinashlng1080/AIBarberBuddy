import { useAuth as useClerkAuth, useUser as useClerkUser } from "@clerk/clerk-expo";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect } from "react";

export function useAuth() {
  const { isLoaded, isSignedIn, signOut, getToken } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();

  const convexUser = useQuery(
    api.users.queries.getCurrentUser,
    isSignedIn ? {} : "skip"
  );

  const createOrUpdateUser = useMutation(api.users.mutations.createOrUpdate);

  // Sync Clerk user to Convex
  useEffect(() => {
    if (isSignedIn && clerkUser && convexUser === null) {
      createOrUpdateUser({
        clerkId: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress || "",
        firstName: clerkUser.firstName || "",
        lastName: clerkUser.lastName || "",
        phone: clerkUser.primaryPhoneNumber?.phoneNumber,
        avatarUrl: clerkUser.imageUrl,
      });
    }
  }, [isSignedIn, clerkUser, convexUser, createOrUpdateUser]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return {
    isLoaded,
    isSignedIn,
    clerkUser,
    convexUser,
    signOut: handleSignOut,
    getToken,
    isLoading: !isLoaded || (isSignedIn && convexUser === undefined),
    isClient: convexUser?.role === "client",
    isAdmin: convexUser?.role === "admin" || convexUser?.role === "owner",
    isStylist: convexUser?.role === "stylist",
    isOwner: convexUser?.role === "owner",
  };
}
