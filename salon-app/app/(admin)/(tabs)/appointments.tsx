import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { format, startOfDay, endOfDay, addDays, subDays } from "date-fns";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react-native";
import { useAdminAppointments } from "../../../hooks/useAdmin";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { AppointmentRow } from "../../../components/admin/AppointmentRow";
import { ScreenHeader } from "../../../components/common/Header";

export default function AdminAppointmentsScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const startDate = startOfDay(selectedDate).getTime();
  const endDate = endOfDay(selectedDate).getTime();

  const { appointments, isLoading, updateStatus } = useAdminAppointments(
    startDate,
    endDate
  );

  const handlePreviousDay = () => {
    setSelectedDate((prev) => subDays(prev, 1));
  };

  const handleNextDay = () => {
    setSelectedDate((prev) => addDays(prev, 1));
  };

  const handleStatusChange = async (appointmentId: string, status: any) => {
    await updateStatus(appointmentId as any, status);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Appointments" />

      {/* Date Selector */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={handlePreviousDay}
          className="p-2 rounded-full active:bg-gray-100"
        >
          <ChevronLeft size={24} color="#1F2937" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-lg font-bold text-gray-900">
            {format(selectedDate, "EEEE")}
          </Text>
          <Text className="text-gray-500">
            {format(selectedDate, "MMMM d, yyyy")}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleNextDay}
          className="p-2 rounded-full active:bg-gray-100"
        >
          <ChevronRight size={24} color="#1F2937" />
        </TouchableOpacity>
      </View>

      {/* Quick Date Filters */}
      <View className="flex-row px-4 py-2 gap-2 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => setSelectedDate(new Date())}
          className={`px-4 py-2 rounded-full ${
            format(selectedDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
              ? "bg-primary-600"
              : "bg-gray-100"
          }`}
        >
          <Text
            className={`font-medium ${
              format(selectedDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
                ? "text-white"
                : "text-gray-700"
            }`}
          >
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedDate(addDays(new Date(), 1))}
          className={`px-4 py-2 rounded-full ${
            format(selectedDate, "yyyy-MM-dd") ===
            format(addDays(new Date(), 1), "yyyy-MM-dd")
              ? "bg-primary-600"
              : "bg-gray-100"
          }`}
        >
          <Text
            className={`font-medium ${
              format(selectedDate, "yyyy-MM-dd") ===
              format(addDays(new Date(), 1), "yyyy-MM-dd")
                ? "text-white"
                : "text-gray-700"
            }`}
          >
            Tomorrow
          </Text>
        </TouchableOpacity>
      </View>

      {/* Appointments List */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={appointments?.sort((a: any, b: any) => a.startTime - b.startTime)}
          keyExtractor={(item: any) => item._id}
          contentContainerClassName="px-4 py-4 gap-3"
          renderItem={({ item }: any) => (
            <AppointmentRow
              appointment={item}
              onPress={() => router.push(`/(admin)/appointment/${item._id}`)}
              showQuickActions
              onStatusChange={(status) => handleStatusChange(item._id, status)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No appointments"
              description={`No appointments scheduled for ${format(selectedDate, "MMMM d")}`}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
