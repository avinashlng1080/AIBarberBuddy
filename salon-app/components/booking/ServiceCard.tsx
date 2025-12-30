import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Clock, Zap } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { formatMUR, formatDuration, formatCategoryName } from "../../lib/utils";
import type { Service } from "../../types";

interface ServiceCardProps {
  service: Service;
  onPress: () => void;
  showCategory?: boolean;
}

export function ServiceCard({
  service,
  onPress,
  showCategory = false,
}: ServiceCardProps) {
  return (
    <Card variant="outlined" padding="none" onPress={onPress}>
      <View className="flex-row">
        {service.imageUrl && (
          <Image
            source={{ uri: service.imageUrl }}
            className="w-24 h-24 rounded-l-2xl bg-gray-200"
          />
        )}
        <View className="flex-1 p-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">
                {service.name}
              </Text>
              {showCategory && (
                <Text className="text-sm text-gray-500">
                  {formatCategoryName(service.category)}
                </Text>
              )}
            </View>
            <Text className="text-base font-bold text-primary-600">
              {formatMUR(service.basePrice)}
            </Text>
          </View>

          {service.description && (
            <Text
              className="mt-1 text-sm text-gray-500"
              numberOfLines={2}
            >
              {service.description}
            </Text>
          )}

          <View className="mt-3 flex-row items-center gap-3">
            <View className="flex-row items-center">
              <Clock size={14} color="#6B7280" />
              <Text className="ml-1 text-sm text-gray-500">
                {formatDuration(service.duration)}
              </Text>
            </View>

            {service.isOffPeakEligible && (
              <Badge variant="info" size="sm">
                <View className="flex-row items-center">
                  <Zap size={12} color="#1D4ED8" />
                  <Text className="ml-1">Off-peak bonus</Text>
                </View>
              </Badge>
            )}

            <Badge variant="success" size="sm">
              +{service.pointsEarned} pts
            </Badge>
          </View>
        </View>
      </View>
    </Card>
  );
}

interface ServiceCardCompactProps {
  service: Service;
  onPress?: () => void;
  selected?: boolean;
}

export function ServiceCardCompact({
  service,
  onPress,
  selected = false,
}: ServiceCardCompactProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`rounded-xl border-2 p-3 ${
        selected ? "border-primary-600 bg-primary-50" : "border-gray-200 bg-white"
      }`}
      activeOpacity={0.7}
    >
      <Text
        className={`font-medium ${selected ? "text-primary-600" : "text-gray-900"}`}
      >
        {service.name}
      </Text>
      <View className="mt-1 flex-row items-center justify-between">
        <Text className="text-sm text-gray-500">
          {formatDuration(service.duration)}
        </Text>
        <Text className="font-semibold text-gray-900">
          {formatMUR(service.basePrice)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
