import React from "react";
import { View, Text } from "react-native";
import { Calendar, Clock, User, Tag, Gift } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Avatar } from "../ui/Avatar";
import { formatMUR, formatDuration, formatDate, formatTime } from "../../lib/utils";
import type { Service, StylistWithUser } from "../../types";

interface BookingSummaryProps {
  service: Service | null;
  stylist: StylistWithUser | null;
  date: string | undefined;
  time: string | undefined;
  originalPrice: number;
  discountAmount?: number;
  discountReason?: string;
  finalPrice: number;
  pointsToEarn: number;
}

export function BookingSummary({
  service,
  stylist,
  date,
  time,
  originalPrice,
  discountAmount = 0,
  discountReason,
  finalPrice,
  pointsToEarn,
}: BookingSummaryProps) {
  const dateTime = date && time
    ? new Date(`${date}T${time}`)
    : null;

  return (
    <Card variant="outlined" padding="md">
      <Text className="text-lg font-bold text-gray-900 mb-4">
        Booking Summary
      </Text>

      {/* Service */}
      {service && (
        <View className="flex-row items-center py-3 border-b border-gray-100">
          <View className="w-8">
            <Tag size={18} color="#6B7280" />
          </View>
          <View className="flex-1">
            <Text className="text-sm text-gray-500">Service</Text>
            <Text className="font-medium text-gray-900">{service.name}</Text>
            <Text className="text-sm text-gray-500">
              {formatDuration(service.duration)}
            </Text>
          </View>
        </View>
      )}

      {/* Stylist */}
      {stylist && (
        <View className="flex-row items-center py-3 border-b border-gray-100">
          <View className="w-8">
            <User size={18} color="#6B7280" />
          </View>
          <View className="flex-1 flex-row items-center">
            <Avatar
              src={stylist.user?.avatarUrl}
              firstName={stylist.user?.firstName || ""}
              lastName={stylist.user?.lastName || ""}
              size="sm"
            />
            <View className="ml-2">
              <Text className="text-sm text-gray-500">Stylist</Text>
              <Text className="font-medium text-gray-900">
                {stylist.user?.firstName} {stylist.user?.lastName}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Date & Time */}
      {dateTime && (
        <View className="flex-row items-center py-3 border-b border-gray-100">
          <View className="w-8">
            <Calendar size={18} color="#6B7280" />
          </View>
          <View className="flex-1">
            <Text className="text-sm text-gray-500">Date & Time</Text>
            <Text className="font-medium text-gray-900">
              {formatDate(dateTime)} at {formatTime(dateTime)}
            </Text>
          </View>
        </View>
      )}

      {/* Price breakdown */}
      <View className="pt-4">
        <View className="flex-row justify-between mb-2">
          <Text className="text-gray-500">Subtotal</Text>
          <Text className="text-gray-900">{formatMUR(originalPrice)}</Text>
        </View>

        {discountAmount > 0 && (
          <View className="flex-row justify-between mb-2">
            <View className="flex-row items-center">
              <Gift size={14} color="#10B981" />
              <Text className="ml-1 text-green-600">{discountReason}</Text>
            </View>
            <Text className="text-green-600">-{formatMUR(discountAmount)}</Text>
          </View>
        )}

        <View className="flex-row justify-between pt-2 border-t border-gray-200">
          <Text className="text-lg font-bold text-gray-900">Total</Text>
          <Text className="text-lg font-bold text-primary-600">
            {formatMUR(finalPrice)}
          </Text>
        </View>

        <View className="mt-3 rounded-lg bg-green-50 p-2">
          <Text className="text-center text-sm text-green-700">
            You'll earn <Text className="font-bold">{pointsToEarn} points</Text> for this booking
          </Text>
        </View>
      </View>
    </Card>
  );
}
