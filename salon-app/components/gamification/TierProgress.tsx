import React from "react";
import { View, Text } from "react-native";
import { ChevronRight } from "lucide-react-native";
import type { Tier } from "../../types";

interface TierProgressProps {
  currentPoints: number;
  currentTier: Tier | null;
  nextTier: Tier | null;
}

export function TierProgress({
  currentPoints,
  currentTier,
  nextTier,
}: TierProgressProps) {
  if (!currentTier) {
    return null;
  }

  const progressPercentage = nextTier
    ? Math.min(
        ((currentPoints - currentTier.minPoints) /
          (nextTier.minPoints - currentTier.minPoints)) *
          100,
        100
      )
    : 100;

  const pointsToNextTier = nextTier
    ? nextTier.minPoints - currentPoints
    : 0;

  return (
    <View className="rounded-2xl bg-white p-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <View
            className="w-4 h-4 rounded-full mr-2"
            style={{ backgroundColor: currentTier.color }}
          />
          <Text className="font-semibold text-gray-900">
            {currentTier.name}
          </Text>
        </View>
        {nextTier && (
          <>
            <ChevronRight size={16} color="#9CA3AF" />
            <View className="flex-row items-center">
              <View
                className="w-4 h-4 rounded-full mr-2"
                style={{ backgroundColor: nextTier.color }}
              />
              <Text className="font-semibold text-gray-900">
                {nextTier.name}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Progress bar */}
      <View className="h-3 rounded-full bg-gray-200 overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{
            width: `${progressPercentage}%`,
            backgroundColor: currentTier.color,
          }}
        />
      </View>

      <View className="flex-row justify-between mt-2">
        <Text className="text-sm text-gray-500">
          {currentPoints.toLocaleString()} pts
        </Text>
        {nextTier ? (
          <Text className="text-sm text-gray-500">
            {nextTier.minPoints.toLocaleString()} pts
          </Text>
        ) : (
          <Text className="text-sm text-green-600 font-medium">
            Max tier reached!
          </Text>
        )}
      </View>

      {nextTier && (
        <Text className="mt-2 text-center text-sm text-gray-600">
          <Text className="font-semibold text-primary-600">
            {pointsToNextTier.toLocaleString()} more points
          </Text>{" "}
          to reach {nextTier.name}
        </Text>
      )}
    </View>
  );
}
