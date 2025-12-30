import React from "react";
import { View, Text } from "react-native";
import { Tag, Gift, Percent } from "lucide-react-native";
import { formatMUR } from "../../lib/utils";

interface PriceBreakdownProps {
  subtotal: number;
  tierDiscount?: { name: string; amount: number; percent: number };
  rewardDiscount?: { name: string; amount: number };
  total: number;
}

export function PriceBreakdown({
  subtotal,
  tierDiscount,
  rewardDiscount,
  total,
}: PriceBreakdownProps) {
  const hasDiscounts = tierDiscount || rewardDiscount;

  return (
    <View className="rounded-xl bg-gray-50 p-4">
      {/* Subtotal */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Tag size={16} color="#6B7280" />
          <Text className="ml-2 text-gray-600">Service price</Text>
        </View>
        <Text className="text-gray-900">{formatMUR(subtotal)}</Text>
      </View>

      {/* Tier Discount */}
      {tierDiscount && (
        <View className="flex-row justify-between items-center mt-2">
          <View className="flex-row items-center">
            <Percent size={16} color="#10B981" />
            <Text className="ml-2 text-green-600">
              {tierDiscount.name} ({tierDiscount.percent}% off)
            </Text>
          </View>
          <Text className="text-green-600">-{formatMUR(tierDiscount.amount)}</Text>
        </View>
      )}

      {/* Reward Discount */}
      {rewardDiscount && (
        <View className="flex-row justify-between items-center mt-2">
          <View className="flex-row items-center">
            <Gift size={16} color="#10B981" />
            <Text className="ml-2 text-green-600">{rewardDiscount.name}</Text>
          </View>
          <Text className="text-green-600">-{formatMUR(rewardDiscount.amount)}</Text>
        </View>
      )}

      {/* Divider */}
      {hasDiscounts && <View className="border-t border-gray-200 mt-3 pt-3" />}

      {/* Total */}
      <View className="flex-row justify-between items-center mt-1">
        <Text className="text-lg font-bold text-gray-900">Total</Text>
        <Text className="text-lg font-bold text-primary-600">
          {formatMUR(total)}
        </Text>
      </View>

      {/* Savings */}
      {hasDiscounts && subtotal > total && (
        <View className="mt-2 rounded-lg bg-green-100 p-2">
          <Text className="text-center text-sm text-green-700">
            You're saving{" "}
            <Text className="font-bold">{formatMUR(subtotal - total)}</Text>!
          </Text>
        </View>
      )}
    </View>
  );
}
