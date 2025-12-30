import React, { useState } from "react";
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Gift, Award, History, Users } from "lucide-react-native";
import { useAuth } from "../../../hooks/useAuth";
import { useLoyalty, useTiers, useAllBadges } from "../../../hooks/useLoyalty";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { PointsBalance } from "../../../components/gamification/PointsBadge";
import { TierProgress } from "../../../components/gamification/TierProgress";
import { TierCard } from "../../../components/gamification/TierCard";
import { AchievementCard } from "../../../components/gamification/AchievementCard";
import { RewardCard, UserRewardCard } from "../../../components/gamification/RewardCard";
import { StreakCard } from "../../../components/gamification/StreakIndicator";
import { PointsHistory } from "../../../components/gamification/PointsHistory";
import { ScreenHeader } from "../../../components/common/Header";

type TabType = "overview" | "rewards" | "badges" | "history";

export default function RewardsScreen() {
  const router = useRouter();
  const { convexUser } = useAuth();
  const {
    summary,
    badges: userBadges,
    pointsHistory,
    availableRewards,
    userRewards,
    isLoading,
    redeemReward,
  } = useLoyalty();
  const tiers = useTiers();
  const allBadges = useAllBadges();

  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [redeemingRewardId, setRedeemingRewardId] = useState<string | null>(null);

  const handleRedeemReward = async (rewardId: string) => {
    try {
      setRedeemingRewardId(rewardId);
      await redeemReward(rewardId as any);
      Alert.alert("Success!", "Reward redeemed successfully!");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to redeem reward");
    } finally {
      setRedeemingRewardId(null);
    }
  };

  if (!convexUser || isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  const tabs = [
    { key: "overview", label: "Overview", icon: Award },
    { key: "rewards", label: "Rewards", icon: Gift },
    { key: "badges", label: "Badges", icon: Award },
    { key: "history", label: "History", icon: History },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Rewards" />

      {/* Points Balance */}
      <View className="px-4 py-4 bg-white">
        <PointsBalance
          points={convexUser.loyaltyPoints}
          tierName={summary?.tier?.name}
          tierColor={summary?.tier?.color}
        />
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="px-4 py-3 gap-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key as TabType)}
              className={`flex-row items-center px-4 py-2 rounded-full ${
                isActive ? "bg-primary-600" : "bg-white border border-gray-200"
              }`}
            >
              <Icon size={16} color={isActive ? "#FFFFFF" : "#6B7280"} />
              <Text
                className={`ml-2 font-medium ${
                  isActive ? "text-white" : "text-gray-700"
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Content */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {activeTab === "overview" && (
          <View className="px-4 pb-8 gap-4">
            {/* Tier Progress */}
            {summary && (
              <TierProgress
                currentPoints={convexUser.loyaltyPoints}
                currentTier={summary.tier}
                nextTier={summary.nextTier}
              />
            )}

            {/* Streak */}
            <StreakCard
              currentStreak={convexUser.currentStreak}
              bonusPoints={100}
            />

            {/* Quick Stats */}
            <View className="flex-row gap-3">
              <Card variant="outlined" padding="md" className="flex-1">
                <Text className="text-2xl font-bold text-primary-600">
                  {summary?.badgeCount || 0}
                </Text>
                <Text className="text-gray-500">Badges Earned</Text>
              </Card>
              <Card variant="outlined" padding="md" className="flex-1">
                <Text className="text-2xl font-bold text-primary-600">
                  {summary?.availableRewardsCount || 0}
                </Text>
                <Text className="text-gray-500">Rewards Ready</Text>
              </Card>
            </View>

            {/* Tiers */}
            <Text className="text-lg font-bold text-gray-900 mt-4">Membership Tiers</Text>
            {tiers?.map((tier) => (
              <TierCard
                key={tier._id}
                tier={tier}
                isCurrentTier={tier._id === summary?.tier?._id}
                isUnlocked={convexUser.loyaltyPoints >= tier.minPoints}
              />
            ))}
          </View>
        )}

        {activeTab === "rewards" && (
          <View className="px-4 pb-8">
            {/* My Rewards */}
            {userRewards && userRewards.length > 0 && (
              <View className="mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-3">
                  My Rewards
                </Text>
                {userRewards.map((ur) => (
                  <View key={ur._id} className="mb-3">
                    <UserRewardCard userReward={ur as any} />
                  </View>
                ))}
              </View>
            )}

            {/* Available Rewards */}
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Redeem Points
            </Text>
            {availableRewards?.map((reward) => (
              <View key={reward._id} className="mb-3">
                <RewardCard
                  reward={reward}
                  userPoints={convexUser.loyaltyPoints}
                  onRedeem={() => handleRedeemReward(reward._id)}
                  loading={redeemingRewardId === reward._id}
                />
              </View>
            ))}
            {(!availableRewards || availableRewards.length === 0) && (
              <EmptyState
                icon={<Gift size={48} color="#9CA3AF" />}
                title="No rewards available"
                description="Check back later for new rewards"
              />
            )}
          </View>
        )}

        {activeTab === "badges" && (
          <View className="px-4 pb-8 gap-3">
            {allBadges?.map((badge) => {
              const earned = userBadges?.some((ub: any) => ub._id === badge._id);
              const earnedBadge = userBadges?.find(
                (ub: any) => ub._id === badge._id
              );
              return (
                <AchievementCard
                  key={badge._id}
                  name={badge.name}
                  description={badge.description}
                  iconUrl={badge.iconUrl}
                  pointsValue={badge.pointsValue}
                  isEarned={!!earned}
                  earnedAt={(earnedBadge as any)?.earnedAt}
                  isSecret={badge.isSecret}
                />
              );
            })}
            {(!allBadges || allBadges.length === 0) && (
              <EmptyState
                icon={<Award size={48} color="#9CA3AF" />}
                title="No badges yet"
                description="Complete activities to earn badges"
              />
            )}
          </View>
        )}

        {activeTab === "history" && (
          <View className="px-4 pb-8">
            {pointsHistory && pointsHistory.length > 0 ? (
              <PointsHistory transactions={pointsHistory as any} />
            ) : (
              <EmptyState
                icon={<History size={48} color="#9CA3AF" />}
                title="No points history"
                description="Your points transactions will appear here"
              />
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
