import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronRight, Star } from "lucide-react-native";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { PointsBadge } from "../gamification/PointsBadge";
import { formatMUR, formatRelativeTime } from "../../lib/utils";
import type { User } from "../../types";

interface ClientRowProps {
  client: User;
  totalVisits?: number;
  totalSpent?: number;
  lastVisit?: number;
  onPress: () => void;
}

export function ClientRow({
  client,
  totalVisits,
  totalSpent,
  lastVisit,
  onPress,
}: ClientRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 border border-gray-100"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center">
        <Avatar
          src={client.avatarUrl}
          firstName={client.firstName}
          lastName={client.lastName}
          size="md"
        />

        <View className="flex-1 ml-3">
          <View className="flex-row items-center">
            <Text className="font-semibold text-gray-900">
              {client.firstName} {client.lastName}
            </Text>
            {client.currentStreak > 0 && (
              <Badge variant="warning" size="sm" className="ml-2">
                {client.currentStreak}mo streak
              </Badge>
            )}
          </View>
          <Text className="text-sm text-gray-500">{client.email}</Text>
        </View>

        <ChevronRight size={20} color="#9CA3AF" />
      </View>

      <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <View className="flex-row items-center gap-4">
          <PointsBadge points={client.loyaltyPoints} size="sm" />
          {totalVisits !== undefined && (
            <View className="flex-row items-center">
              <Star size={14} color="#6B7280" />
              <Text className="ml-1 text-sm text-gray-600">{totalVisits} visits</Text>
            </View>
          )}
          {totalSpent !== undefined && (
            <Text className="text-sm text-gray-600">
              {formatMUR(totalSpent)} spent
            </Text>
          )}
        </View>
        {lastVisit && (
          <Text className="text-xs text-gray-400">
            Last: {formatRelativeTime(lastVisit)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
