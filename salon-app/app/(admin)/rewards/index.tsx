import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Gift, Award, Star, TrendingUp, ChevronRight } from "lucide-react-native";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Header } from "../../../components/common/Header";
import { Card } from "../../../components/ui/Card";
import { StatsCard } from "../../../components/admin/StatsCard";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { TIERS } from "../../../constants/Tiers";

export default function RewardsManagementScreen() {
  const router = useRouter();

  const loyaltyStats = useQuery(api.loyalty.queries.getStats);

  if (loyaltyStats === undefined) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Rewards Program" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Overview Stats */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1">
              <StatsCard
                title="Active Members"
                value={loyaltyStats?.activeMembers || 0}
                icon={<Star size={20} color="#8B5CF6" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Points Issued"
                value={loyaltyStats?.totalPointsIssued || 0}
                icon={<TrendingUp size={20} color="#10B981" />}
              />
            </View>
          </View>

          {/* Tiers Management */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Loyalty Tiers
          </Text>
          <Card variant="outlined" padding="none" className="mb-6">
            {TIERS.map((tier, index) => (
              <TouchableOpacity
                key={tier.id}
                onPress={() => router.push(`/(admin)/rewards/tier/${tier.id}`)}
                className={`flex-row items-center p-4 ${
                  index < TIERS.length - 1 ? "border-b border-gray-100" : ""
                }`}
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: `${tier.color}20` }}
                >
                  <Award size={20} color={tier.color} />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-gray-900">
                    {tier.name}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {tier.minPoints.toLocaleString()}+ points
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Text className="text-sm text-gray-400 mr-2">
                    {loyaltyStats?.tierCounts?.[tier.id] || 0} members
                  </Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </TouchableOpacity>
            ))}
          </Card>

          {/* Rewards Management */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Manage Rewards
          </Text>
          <Card variant="outlined" padding="none" className="mb-6">
            <TouchableOpacity
              onPress={() => router.push("/(admin)/rewards/list")}
              className="flex-row items-center p-4 border-b border-gray-100"
            >
              <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center">
                <Gift size={20} color="#8B5CF6" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-gray-900">
                  Available Rewards
                </Text>
                <Text className="text-sm text-gray-500">
                  Manage redeemable rewards
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/(admin)/rewards/badges")}
              className="flex-row items-center p-4"
            >
              <View className="w-10 h-10 rounded-full bg-amber-100 items-center justify-center">
                <Award size={20} color="#F59E0B" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-gray-900">
                  Badges & Achievements
                </Text>
                <Text className="text-sm text-gray-500">
                  Manage achievement badges
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </Card>

          {/* Points Settings */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Points Configuration
          </Text>
          <Card variant="outlined" padding="md">
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Points per booking</Text>
              <Text className="font-medium text-gray-900">50</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Points per review</Text>
              <Text className="font-medium text-gray-900">30</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Referral bonus</Text>
              <Text className="font-medium text-gray-900">200</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">On-time bonus</Text>
              <Text className="font-medium text-gray-900">20</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Off-peak bonus</Text>
              <Text className="font-medium text-gray-900">40</Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">Streak bonus</Text>
              <Text className="font-medium text-gray-900">100</Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
