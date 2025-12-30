import React, { useEffect } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

export default function Index() {
  const { isLoaded, isSignedIn, convexUser, isLoading } = useAuth();

  // Show loading while checking auth state
  if (!isLoaded || isLoading) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  // Not signed in - go to sign in
  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  // Check user role and redirect appropriately
  if (convexUser) {
    if (convexUser.role === "admin" || convexUser.role === "owner") {
      return <Redirect href="/(admin)/(tabs)/dashboard" />;
    }

    if (convexUser.role === "stylist") {
      return <Redirect href="/(admin)/(tabs)/appointments" />;
    }

    // Default to client
    return <Redirect href="/(client)/(tabs)" />;
  }

  // Waiting for user to be created in Convex
  return <LoadingSpinner fullScreen message="Setting up your account..." />;
}
