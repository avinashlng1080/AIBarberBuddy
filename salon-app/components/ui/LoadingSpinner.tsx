import React from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { cn } from "../../lib/utils";

interface LoadingSpinnerProps {
  size?: "small" | "large";
  color?: string;
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function LoadingSpinner({
  size = "large",
  color = "#8B5CF6",
  message,
  fullScreen = false,
  className,
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size={size} color={color} />
        {message && (
          <Text className="mt-4 text-gray-500">{message}</Text>
        )}
      </View>
    );
  }

  return (
    <View className={cn("items-center justify-center py-8", className)}>
      <ActivityIndicator size={size} color={color} />
      {message && (
        <Text className="mt-4 text-gray-500">{message}</Text>
      )}
    </View>
  );
}

export function LoadingOverlay({
  visible,
  message,
}: {
  visible: boolean;
  message?: string;
}) {
  if (!visible) return null;

  return (
    <View className="absolute inset-0 z-50 items-center justify-center bg-black/50">
      <View className="rounded-2xl bg-white p-6">
        <ActivityIndicator size="large" color="#8B5CF6" />
        {message && (
          <Text className="mt-4 text-center text-gray-600">{message}</Text>
        )}
      </View>
    </View>
  );
}
