import React from "react";
import { View, Text } from "react-native";
import { Check, Award, Crown, Medal, Gem } from "lucide-react-native";
import { Card } from "../ui/Card";
import type { Tier } from "../../types";

interface TierCardProps {
  tier: Tier;
  isCurrentTier: boolean;
  isUnlocked: boolean;
}

export function TierCard({ tier, isCurrentTier, isUnlocked }: TierCardProps) {
  const getIcon = () => {
    const size = 24;
    const color = isUnlocked ? tier.color : "#9CA3AF";

    switch (tier.name.toLowerCase()) {
      case "bronze":
        return <Award size={size} color={color} />;
      case "silver":
        return <Medal size={size} color={color} />;
      case "gold":
        return <Crown size={size} color={color} />;
      case "platinum":
        return <Gem size={size} color={color} />;
      default:
        return <Award size={size} color={color} />;
    }
  };

  return (
    <Card
      variant={isCurrentTier ? "elevated" : "outlined"}
      padding="md"
      className={isCurrentTier ? "border-2 border-primary-600" : ""}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center">
          <View
            className="p-2 rounded-full"
            style={{
              backgroundColor: isUnlocked ? tier.color + "20" : "#F3F4F6",
            }}
          >
            {getIcon()}
          </View>
          <View className="ml-3">
            <Text
              className={`text-lg font-bold ${
                isUnlocked ? "text-gray-900" : "text-gray-400"
              }`}
            >
              {tier.name}
            </Text>
            <Text className="text-sm text-gray-500">
              {tier.minPoints.toLocaleString()} points required
            </Text>
          </View>
        </View>
        {isCurrentTier && (
          <View className="rounded-full bg-primary-600 p-1">
            <Check size={16} color="white" />
          </View>
        )}
      </View>

      {tier.discountPercent > 0 && (
        <View className="mt-3 flex-row items-center">
          <View
            className="rounded-full px-2 py-1"
            style={{ backgroundColor: tier.color + "20" }}
          >
            <Text style={{ color: tier.color }} className="font-bold">
              {tier.discountPercent}% OFF
            </Text>
          </View>
          <Text className="ml-2 text-sm text-gray-500">on all services</Text>
        </View>
      )}

      <View className="mt-3">
        <Text className="text-sm font-medium text-gray-700 mb-2">Benefits:</Text>
        {tier.benefits.map((benefit, index) => (
          <View key={index} className="flex-row items-start mb-1">
            <Check
              size={14}
              color={isUnlocked ? "#10B981" : "#9CA3AF"}
              className="mt-0.5"
            />
            <Text
              className={`ml-2 text-sm ${
                isUnlocked ? "text-gray-600" : "text-gray-400"
              }`}
            >
              {benefit}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
