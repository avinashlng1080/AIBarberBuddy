import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Star, Check } from "lucide-react-native";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import type { StylistWithUser } from "../../types";

interface StylistCardProps {
  stylist: StylistWithUser;
  onPress: () => void;
}

export function StylistCard({ stylist, onPress }: StylistCardProps) {
  return (
    <Card variant="elevated" padding="md" onPress={onPress}>
      <View className="flex-row items-center">
        <Avatar
          src={stylist.user?.avatarUrl}
          firstName={stylist.user?.firstName || ""}
          lastName={stylist.user?.lastName || ""}
          size="lg"
        />
        <View className="ml-4 flex-1">
          <Text className="text-lg font-semibold text-gray-900">
            {stylist.user?.firstName} {stylist.user?.lastName}
          </Text>

          {stylist.specialties.length > 0 && (
            <Text className="text-sm text-gray-500" numberOfLines={1}>
              {stylist.specialties.join(" • ")}
            </Text>
          )}

          <View className="mt-2 flex-row items-center">
            <Star size={16} color="#F59E0B" fill="#F59E0B" />
            <Text className="ml-1 font-medium text-gray-900">
              {stylist.rating.toFixed(1)}
            </Text>
            <Text className="ml-1 text-gray-500">
              ({stylist.reviewCount} reviews)
            </Text>
          </View>
        </View>
      </View>

      {stylist.bio && (
        <Text className="mt-3 text-sm text-gray-600" numberOfLines={2}>
          {stylist.bio}
        </Text>
      )}
    </Card>
  );
}

interface StylistCardCompactProps {
  stylist: StylistWithUser;
  onPress?: () => void;
  selected?: boolean;
  customPrice?: number;
}

export function StylistCardCompact({
  stylist,
  onPress,
  selected = false,
  customPrice,
}: StylistCardCompactProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-row items-center rounded-xl border-2 p-3 ${
        selected ? "border-primary-600 bg-primary-50" : "border-gray-200 bg-white"
      }`}
      activeOpacity={0.7}
    >
      <Avatar
        src={stylist.user?.avatarUrl}
        firstName={stylist.user?.firstName || ""}
        lastName={stylist.user?.lastName || ""}
        size="md"
      />
      <View className="ml-3 flex-1">
        <Text
          className={`font-medium ${selected ? "text-primary-600" : "text-gray-900"}`}
        >
          {stylist.user?.firstName} {stylist.user?.lastName}
        </Text>
        <View className="flex-row items-center">
          <Star size={12} color="#F59E0B" fill="#F59E0B" />
          <Text className="ml-1 text-sm text-gray-500">
            {stylist.rating.toFixed(1)}
          </Text>
        </View>
      </View>
      {selected && (
        <View className="rounded-full bg-primary-600 p-1">
          <Check size={16} color="white" />
        </View>
      )}
    </TouchableOpacity>
  );
}

interface FeaturedStylistCardProps {
  stylist: StylistWithUser;
  onPress: () => void;
}

export function FeaturedStylistCard({
  stylist,
  onPress,
}: FeaturedStylistCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="mr-4 w-32 items-center"
      activeOpacity={0.7}
    >
      <Avatar
        src={stylist.user?.avatarUrl}
        firstName={stylist.user?.firstName || ""}
        lastName={stylist.user?.lastName || ""}
        size="xl"
      />
      <Text className="mt-2 text-center font-semibold text-gray-900">
        {stylist.user?.firstName}
      </Text>
      <View className="mt-1 flex-row items-center">
        <Star size={12} color="#F59E0B" fill="#F59E0B" />
        <Text className="ml-1 text-sm text-gray-500">
          {stylist.rating.toFixed(1)}
        </Text>
      </View>
      {stylist.specialties[0] && (
        <Badge variant="default" size="sm" className="mt-2">
          {stylist.specialties[0]}
        </Badge>
      )}
    </TouchableOpacity>
  );
}
