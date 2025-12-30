import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Gift, Clock } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { formatMUR, formatRelativeTime } from "../../lib/utils";
import type { Reward, UserReward } from "../../types";

interface RewardCardProps {
  reward: Reward;
  userPoints: number;
  onRedeem: () => void;
  loading?: boolean;
}

export function RewardCard({
  reward,
  userPoints,
  onRedeem,
  loading = false,
}: RewardCardProps) {
  const canAfford = userPoints >= reward.pointsCost;
  const isLimited = reward.stockCount !== undefined;
  const isExpiring = reward.expiresAt && reward.expiresAt - Date.now() < 7 * 24 * 60 * 60 * 1000;

  const getRewardValueDisplay = () => {
    switch (reward.type) {
      case "discount_percent":
        return `${reward.value}% off`;
      case "discount_fixed":
        return `${formatMUR(reward.value as number)} off`;
      case "free_service":
        return "Free service";
      case "free_addon":
        return "Free add-on";
      case "product":
        return "Free product";
      default:
        return "";
    }
  };

  return (
    <Card variant="outlined" padding="md">
      <View className="flex-row">
        {reward.imageUrl ? (
          <Image
            source={{ uri: reward.imageUrl }}
            className="w-20 h-20 rounded-xl bg-gray-200"
          />
        ) : (
          <View className="w-20 h-20 rounded-xl bg-primary-100 items-center justify-center">
            <Gift size={32} color="#8B5CF6" />
          </View>
        )}

        <View className="ml-4 flex-1">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900">{reward.name}</Text>
              <Text className="text-sm text-primary-600 font-bold">
                {getRewardValueDisplay()}
              </Text>
            </View>
            <View className="items-end">
              <Text className="font-bold text-amber-600">
                {reward.pointsCost.toLocaleString()}
              </Text>
              <Text className="text-xs text-gray-500">points</Text>
            </View>
          </View>

          {reward.description && (
            <Text className="mt-1 text-sm text-gray-500" numberOfLines={2}>
              {reward.description}
            </Text>
          )}

          <View className="mt-2 flex-row items-center gap-2">
            {isLimited && reward.stockCount !== undefined && (
              <Badge variant="warning" size="sm">
                {reward.stockCount} left
              </Badge>
            )}
            {isExpiring && reward.expiresAt && (
              <Badge variant="error" size="sm">
                <View className="flex-row items-center">
                  <Clock size={10} color="#B91C1C" />
                  <Text className="ml-1">Expires soon</Text>
                </View>
              </Badge>
            )}
          </View>
        </View>
      </View>

      <View className="mt-4">
        <Button
          onPress={onRedeem}
          disabled={!canAfford}
          loading={loading}
          variant={canAfford ? "primary" : "outline"}
          size="md"
        >
          {canAfford ? "Redeem Reward" : `Need ${reward.pointsCost - userPoints} more pts`}
        </Button>
      </View>
    </Card>
  );
}

interface UserRewardCardProps {
  userReward: UserReward & { reward: Reward | null };
  onUse?: () => void;
}

export function UserRewardCard({ userReward, onUse }: UserRewardCardProps) {
  if (!userReward.reward) return null;

  const isExpired = userReward.status === "expired";
  const isUsed = userReward.status === "used";
  const isAvailable = userReward.status === "available";

  return (
    <Card
      variant="outlined"
      padding="md"
      className={isExpired || isUsed ? "opacity-60" : ""}
    >
      <View className="flex-row items-center">
        <View className="w-12 h-12 rounded-xl bg-primary-100 items-center justify-center">
          <Gift size={24} color="#8B5CF6" />
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-gray-900">
            {userReward.reward.name}
          </Text>
          <Text className="text-sm text-gray-500">
            Redeemed {formatRelativeTime(userReward.redeemedAt)}
          </Text>
        </View>
        <Badge
          variant={isAvailable ? "success" : isUsed ? "default" : "error"}
          size="sm"
        >
          {isAvailable ? "Available" : isUsed ? "Used" : "Expired"}
        </Badge>
      </View>

      {isAvailable && onUse && (
        <Button onPress={onUse} variant="outline" size="sm" className="mt-3">
          Use Now
        </Button>
      )}
    </Card>
  );
}
