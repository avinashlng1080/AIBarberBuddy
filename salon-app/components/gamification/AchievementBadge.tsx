import React from "react";
import { View, Text, Image } from "react-native";
import { Lock } from "lucide-react-native";
import { cn } from "../../lib/utils";

interface AchievementBadgeProps {
  name: string;
  iconUrl: string;
  isEarned: boolean;
  isSecret?: boolean;
  size?: "sm" | "md" | "lg";
}

export function AchievementBadge({
  name,
  iconUrl,
  isEarned,
  isSecret = false,
  size = "md",
}: AchievementBadgeProps) {
  const sizeStyles = {
    sm: "w-12 h-12",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  const textSizeStyles = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <View className="items-center">
      <View
        className={cn(
          "items-center justify-center rounded-full",
          sizeStyles[size],
          isEarned ? "bg-primary-100" : "bg-gray-200"
        )}
      >
        {isSecret && !isEarned ? (
          <Lock size={size === "lg" ? 32 : 24} color="#9CA3AF" />
        ) : (
          <Image
            source={{ uri: iconUrl }}
            className={cn("rounded-full", sizeStyles[size])}
            style={{ opacity: isEarned ? 1 : 0.4 }}
          />
        )}
      </View>
      <Text
        className={cn(
          "mt-1 text-center font-medium",
          textSizeStyles[size],
          isEarned ? "text-gray-900" : "text-gray-400"
        )}
      >
        {isSecret && !isEarned ? "???" : name}
      </Text>
    </View>
  );
}
