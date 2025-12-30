import React from "react";
import { View, Text } from "react-native";
import { Coins } from "lucide-react-native";
import { cn } from "../../lib/utils";

interface PointsBadgeProps {
  points: number;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

export function PointsBadge({
  points,
  size = "md",
  showIcon = true,
  className,
}: PointsBadgeProps) {
  const sizeStyles = {
    sm: "px-2 py-1",
    md: "px-3 py-1.5",
    lg: "px-4 py-2",
  };

  const textSizeStyles = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  return (
    <View
      className={cn(
        "flex-row items-center rounded-full bg-amber-100",
        sizeStyles[size],
        className
      )}
    >
      {showIcon && (
        <Coins size={iconSizes[size]} color="#D97706" />
      )}
      <Text
        className={cn(
          "font-bold text-amber-700",
          showIcon && "ml-1",
          textSizeStyles[size]
        )}
      >
        {points.toLocaleString()} pts
      </Text>
    </View>
  );
}

interface PointsBalanceProps {
  points: number;
  tierName?: string;
  tierColor?: string;
}

export function PointsBalance({
  points,
  tierName,
  tierColor = "#8B5CF6",
}: PointsBalanceProps) {
  return (
    <View className="items-center">
      <View className="flex-row items-center">
        <Coins size={32} color="#D97706" />
        <Text className="ml-2 text-4xl font-bold text-gray-900">
          {points.toLocaleString()}
        </Text>
      </View>
      <Text className="text-gray-500">Loyalty Points</Text>
      {tierName && (
        <View
          className="mt-2 rounded-full px-4 py-1"
          style={{ backgroundColor: tierColor + "20" }}
        >
          <Text style={{ color: tierColor }} className="font-semibold">
            {tierName} Member
          </Text>
        </View>
      )}
    </View>
  );
}
