import React from "react";
import { View, Text, FlatList } from "react-native";
import {
  CheckCircle,
  Star,
  Users,
  Clock,
  Zap,
  Flame,
  Sparkles,
  Gift,
  Award,
  Settings
} from "lucide-react-native";
import { formatRelativeTime } from "../../lib/utils";
import type { PointsTransaction, PointsTransactionType } from "../../types";

interface PointsHistoryProps {
  transactions: PointsTransaction[];
}

export function PointsHistory({ transactions }: PointsHistoryProps) {
  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <PointsHistoryItem transaction={item} />}
      ItemSeparatorComponent={() => <View className="h-2" />}
      ListEmptyComponent={
        <View className="items-center py-8">
          <Text className="text-gray-500">No points history yet</Text>
        </View>
      }
    />
  );
}

function PointsHistoryItem({ transaction }: { transaction: PointsTransaction }) {
  const isPositive = transaction.points > 0;

  const getIcon = () => {
    const size = 20;
    const color = isPositive ? "#10B981" : "#EF4444";

    const icons: Record<PointsTransactionType, React.ReactNode> = {
      booking_complete: <CheckCircle size={size} color={color} />,
      review_posted: <Star size={size} color={color} />,
      referral_bonus: <Users size={size} color={color} />,
      early_bird: <Clock size={size} color={color} />,
      off_peak: <Zap size={size} color={color} />,
      streak_bonus: <Flame size={size} color={color} />,
      on_time_bonus: <Clock size={size} color={color} />,
      new_service_bonus: <Sparkles size={size} color={color} />,
      redemption: <Gift size={size} color={color} />,
      tier_bonus: <Award size={size} color={color} />,
      manual_adjustment: <Settings size={size} color={color} />,
    };

    return icons[transaction.type] || <CheckCircle size={size} color={color} />;
  };

  const getTitle = (): string => {
    const titles: Record<PointsTransactionType, string> = {
      booking_complete: "Booking completed",
      review_posted: "Review posted",
      referral_bonus: "Referral bonus",
      early_bird: "Early bird bonus",
      off_peak: "Off-peak bonus",
      streak_bonus: "Streak bonus",
      on_time_bonus: "On-time bonus",
      new_service_bonus: "New service bonus",
      redemption: "Reward redeemed",
      tier_bonus: "Tier bonus",
      manual_adjustment: "Points adjustment",
    };

    return titles[transaction.type] || "Points";
  };

  return (
    <View className="flex-row items-center rounded-xl bg-white p-3 border border-gray-100">
      <View
        className={`w-10 h-10 rounded-full items-center justify-center ${
          isPositive ? "bg-green-100" : "bg-red-100"
        }`}
      >
        {getIcon()}
      </View>

      <View className="ml-3 flex-1">
        <Text className="font-medium text-gray-900">{getTitle()}</Text>
        {transaction.description && (
          <Text className="text-sm text-gray-500" numberOfLines={1}>
            {transaction.description}
          </Text>
        )}
      </View>

      <View className="items-end">
        <Text
          className={`font-bold ${
            isPositive ? "text-green-600" : "text-red-600"
          }`}
        >
          {isPositive ? "+" : ""}{transaction.points}
        </Text>
        <Text className="text-xs text-gray-400">
          {/* Points earned/used would need a timestamp field */}
        </Text>
      </View>
    </View>
  );
}
