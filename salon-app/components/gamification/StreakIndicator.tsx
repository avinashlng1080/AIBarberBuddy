import React from "react";
import { View, Text } from "react-native";
import { Flame } from "lucide-react-native";
import { Card } from "../ui/Card";

interface StreakIndicatorProps {
  currentStreak: number;
  size?: "sm" | "md" | "lg";
}

export function StreakIndicator({
  currentStreak,
  size = "md",
}: StreakIndicatorProps) {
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
    sm: 14,
    md: 18,
    lg: 24,
  };

  if (currentStreak === 0) {
    return null;
  }

  return (
    <View
      className={`flex-row items-center rounded-full bg-orange-100 ${sizeStyles[size]}`}
    >
      <Flame size={iconSizes[size]} color="#EA580C" />
      <Text
        className={`ml-1 font-bold text-orange-600 ${textSizeStyles[size]}`}
      >
        {currentStreak}
      </Text>
    </View>
  );
}

interface StreakCardProps {
  currentStreak: number;
  bonusPoints: number;
}

export function StreakCard({ currentStreak, bonusPoints }: StreakCardProps) {
  return (
    <Card variant="outlined" padding="md" className="bg-gradient-to-r from-orange-50 to-amber-50">
      <View className="flex-row items-center">
        <View className="w-14 h-14 rounded-full bg-orange-100 items-center justify-center">
          <Flame size={28} color="#EA580C" />
        </View>
        <View className="ml-4 flex-1">
          <Text className="text-2xl font-bold text-gray-900">
            {currentStreak} Month{currentStreak !== 1 ? "s" : ""}
          </Text>
          <Text className="text-gray-600">Current Streak</Text>
        </View>
      </View>

      {currentStreak > 0 && (
        <View className="mt-4 rounded-xl bg-white p-3">
          <Text className="text-center text-sm text-gray-600">
            Keep visiting monthly to earn{" "}
            <Text className="font-bold text-amber-600">{bonusPoints} bonus points</Text>{" "}
            each month!
          </Text>
        </View>
      )}

      {currentStreak === 0 && (
        <View className="mt-4 rounded-xl bg-white p-3">
          <Text className="text-center text-sm text-gray-600">
            Book an appointment this month to start your streak and earn bonus points!
          </Text>
        </View>
      )}
    </Card>
  );
}
