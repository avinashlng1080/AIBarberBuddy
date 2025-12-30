import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Calendar } from "lucide-react-native";
import { useAppointments } from "../../../hooks/useBooking";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { AppointmentCard } from "../../../components/booking/AppointmentCard";
import { ScreenHeader } from "../../../components/common/Header";

type TabType = "upcoming" | "past";

export default function BookingsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const { all, isLoading } = useAppointments();

  const now = Date.now();

  const upcomingAppointments = all?.filter(
    (apt) =>
      apt.startTime > now &&
      (apt.status === "pending" || apt.status === "confirmed")
  );

  const pastAppointments = all?.filter(
    (apt) =>
      apt.startTime <= now ||
      apt.status === "completed" ||
      apt.status === "cancelled" ||
      apt.status === "no_show"
  );

  const displayedAppointments =
    activeTab === "upcoming" ? upcomingAppointments : pastAppointments;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="My Bookings" />

      {/* Tabs */}
      <View className="flex-row px-4 mb-4 gap-2">
        <TouchableOpacity
          onPress={() => setActiveTab("upcoming")}
          className={`flex-1 py-3 rounded-xl ${
            activeTab === "upcoming" ? "bg-primary-600" : "bg-white border border-gray-200"
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              activeTab === "upcoming" ? "text-white" : "text-gray-700"
            }`}
          >
            Upcoming
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("past")}
          className={`flex-1 py-3 rounded-xl ${
            activeTab === "past" ? "bg-primary-600" : "bg-white border border-gray-200"
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              activeTab === "past" ? "text-white" : "text-gray-700"
            }`}
          >
            Past
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={displayedAppointments}
          keyExtractor={(item) => item._id}
          contentContainerClassName="px-4 pb-4 gap-3"
          renderItem={({ item }) => (
            <AppointmentCard
              appointment={item as any}
              onPress={() => router.push(`/(client)/appointment/${item._id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Calendar size={48} color="#9CA3AF" />}
              title={
                activeTab === "upcoming"
                  ? "No upcoming appointments"
                  : "No past appointments"
              }
              description={
                activeTab === "upcoming"
                  ? "Book an appointment to get started"
                  : "Your appointment history will appear here"
              }
              actionLabel={activeTab === "upcoming" ? "Book Now" : undefined}
              onAction={
                activeTab === "upcoming"
                  ? () => router.push("/(client)/(tabs)/explore")
                  : undefined
              }
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
