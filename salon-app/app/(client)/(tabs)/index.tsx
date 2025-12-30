import React from "react";
import { View, Text, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight, Scissors, Bell } from "lucide-react-native";
import { useAuth } from "../../../hooks/useAuth";
import { useStylists, useAppointments, useServices } from "../../../hooks/useBooking";
import { useLoyalty } from "../../../hooks/useLoyalty";
import { useNotifications } from "../../../hooks/useNotifications";
import { Avatar } from "../../../components/ui/Avatar";
import { Card } from "../../../components/ui/Card";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { UpcomingAppointmentCard } from "../../../components/booking/AppointmentCard";
import { FeaturedStylistCard } from "../../../components/booking/StylistCard";
import { PointsBadge } from "../../../components/gamification/PointsBadge";
import { TierProgress } from "../../../components/gamification/TierProgress";
import { formatCategoryName, getCategoryIcon } from "../../../lib/utils";

export default function HomeScreen() {
  const router = useRouter();
  const { convexUser } = useAuth();
  const { featured } = useStylists();
  const { upcoming } = useAppointments();
  const { categories } = useServices();
  const { summary } = useLoyalty();
  const { unreadCount } = useNotifications();

  if (!convexUser) {
    return <LoadingSpinner fullScreen />;
  }

  const upcomingAppointment = upcoming?.[0];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-white">
          <View className="flex-row items-center">
            <Avatar
              src={convexUser.avatarUrl}
              firstName={convexUser.firstName}
              lastName={convexUser.lastName}
              size="md"
            />
            <View className="ml-3">
              <Text className="text-gray-500">Hello,</Text>
              <Text className="text-xl font-bold text-gray-900">
                {convexUser.firstName}!
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/notifications")}
            className="relative p-2"
          >
            <Bell size={24} color="#1F2937" />
            {unreadCount > 0 && (
              <View className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full items-center justify-center">
                <Text className="text-xs text-white font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Loyalty Status */}
        <View className="px-4 py-4 bg-white">
          <TouchableOpacity
            onPress={() => router.push("/(client)/(tabs)/rewards")}
            className="flex-row items-center justify-between"
          >
            <PointsBadge points={convexUser.loyaltyPoints} size="lg" />
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
          {summary && (
            <View className="mt-4">
              <TierProgress
                currentPoints={convexUser.loyaltyPoints}
                currentTier={summary.tier}
                nextTier={summary.nextTier}
              />
            </View>
          )}
        </View>

        {/* Upcoming Appointment */}
        {upcomingAppointment && (
          <View className="px-4 mt-4">
            <UpcomingAppointmentCard
              appointment={upcomingAppointment as any}
              onPress={() => router.push(`/(client)/appointment/${upcomingAppointment._id}`)}
            />
          </View>
        )}

        {/* Quick Book */}
        <View className="px-4 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">Quick Book</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-3">
              {categories?.map((cat) => (
                <TouchableOpacity
                  key={cat.category}
                  onPress={() => router.push(`/(client)/(tabs)/explore?category=${cat.category}`)}
                  className="items-center w-20"
                >
                  <View className="w-14 h-14 rounded-full bg-primary-100 items-center justify-center">
                    <Scissors size={24} color="#8B5CF6" />
                  </View>
                  <Text className="text-xs text-gray-600 text-center mt-2" numberOfLines={2}>
                    {formatCategoryName(cat.category)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Featured Stylists */}
        <View className="mt-6">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-lg font-bold text-gray-900">Featured Stylists</Text>
            <TouchableOpacity onPress={() => router.push("/(client)/(tabs)/explore")}>
              <Text className="text-primary-600 font-medium">See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-4"
          >
            {featured?.map((stylist) => (
              <FeaturedStylistCard
                key={stylist._id}
                stylist={stylist as any}
                onPress={() => router.push(`/(client)/stylist/${stylist._id}`)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Book Now CTA */}
        <View className="px-4 mt-6 mb-8">
          <Card
            variant="elevated"
            padding="lg"
            onPress={() => router.push("/(client)/(tabs)/explore")}
            className="bg-primary-600"
          >
            <Text className="text-white text-lg font-bold">
              Ready for a fresh look?
            </Text>
            <Text className="text-primary-100 mt-1">
              Book your next appointment now
            </Text>
            <View className="flex-row items-center mt-3">
              <Text className="text-white font-semibold">Book Now</Text>
              <ChevronRight size={20} color="white" />
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
