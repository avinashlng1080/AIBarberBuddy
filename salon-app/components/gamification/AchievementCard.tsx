import React from "react";
import { View, Text, Image } from "react-native";
import { Lock, Trophy } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { formatRelativeTime } from "../../lib/utils";

interface AchievementCardProps {
  name: string;
  description: string;
  iconUrl: string;
  pointsValue: number;
  isEarned: boolean;
  earnedAt?: number;
  isSecret?: boolean;
  progress?: { current: number; total: number };
}

export function AchievementCard({
  name,
  description,
  iconUrl,
  pointsValue,
  isEarned,
  earnedAt,
  isSecret = false,
  progress,
}: AchievementCardProps) {
  return (
    <Card variant="outlined" padding="md">
      <View className="flex-row items-start">
        <View
          className={`w-16 h-16 rounded-xl items-center justify-center ${
            isEarned ? "bg-primary-100" : "bg-gray-100"
          }`}
        >
          {isSecret && !isEarned ? (
            <Lock size={24} color="#9CA3AF" />
          ) : (
            <Image
              source={{ uri: iconUrl }}
              className="w-12 h-12 rounded-lg"
              style={{ opacity: isEarned ? 1 : 0.4 }}
            />
          )}
        </View>

        <View className="ml-4 flex-1">
          <View className="flex-row items-center justify-between">
            <Text
              className={`font-semibold ${
                isEarned ? "text-gray-900" : "text-gray-400"
              }`}
            >
              {isSecret && !isEarned ? "Secret Badge" : name}
            </Text>
            <Badge
              variant={isEarned ? "success" : "default"}
              size="sm"
            >
              {pointsValue} pts
            </Badge>
          </View>

          <Text
            className={`mt-1 text-sm ${
              isEarned ? "text-gray-600" : "text-gray-400"
            }`}
          >
            {isSecret && !isEarned ? "Complete more bookings to unlock" : description}
          </Text>

          {isEarned && earnedAt && (
            <View className="mt-2 flex-row items-center">
              <Trophy size={14} color="#10B981" />
              <Text className="ml-1 text-sm text-green-600">
                Earned {formatRelativeTime(earnedAt)}
              </Text>
            </View>
          )}

          {!isEarned && progress && (
            <View className="mt-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-gray-500">Progress</Text>
                <Text className="text-xs text-gray-500">
                  {progress.current}/{progress.total}
                </Text>
              </View>
              <View className="mt-1 h-1.5 rounded-full bg-gray-200">
                <View
                  className="h-full rounded-full bg-primary-500"
                  style={{
                    width: `${(progress.current / progress.total) * 100}%`,
                  }}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}
