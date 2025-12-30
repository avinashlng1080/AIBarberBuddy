import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { format } from "date-fns";
import { useServiceById, useStylistById, useStylistAvailability } from "../../../hooks/useBooking";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { DatePicker } from "../../../components/booking/DatePicker";
import { TimeSlotPicker } from "../../../components/booking/TimeSlotPicker";
import { Avatar } from "../../../components/ui/Avatar";
import { formatMUR, formatDuration } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function SelectDateTimeScreen() {
  const router = useRouter();
  const { serviceId, stylistId } = useLocalSearchParams<{
    serviceId: string;
    stylistId: string;
  }>();

  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [selectedTime, setSelectedTime] = useState<string | undefined>();

  const service = useServiceById(serviceId as Id<"services">);
  const stylist = useStylistById(stylistId as Id<"stylists">);
  const availability = useStylistAvailability(
    stylistId as Id<"stylists">,
    selectedDate,
    service?.duration || 30
  );

  if (!service || !stylist) {
    return <LoadingSpinner fullScreen />;
  }

  const handleContinue = () => {
    if (!selectedTime) return;

    router.push({
      pathname: "/(client)/booking/confirm",
      params: {
        serviceId,
        stylistId,
        date: selectedDate,
        time: selectedTime,
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack title="Select Date & Time" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Service & Stylist Summary */}
        <Card variant="outlined" padding="md" className="mx-4 mt-4">
          <View className="flex-row items-center">
            <Avatar
              src={stylist.user?.avatarUrl}
              firstName={stylist.user?.firstName || ""}
              lastName={stylist.user?.lastName || ""}
              size="md"
            />
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-gray-900">
                {stylist.user?.firstName} {stylist.user?.lastName}
              </Text>
              <Text className="text-gray-500">{service.name}</Text>
            </View>
            <View className="items-end">
              <Text className="font-bold text-primary-600">
                {formatMUR(service.basePrice)}
              </Text>
              <Text className="text-sm text-gray-500">
                {formatDuration(service.duration)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Date Picker */}
        <View className="mt-6 px-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Select Date
          </Text>
          <DatePicker
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              setSelectedDate(date);
              setSelectedTime(undefined);
            }}
          />
        </View>

        {/* Time Slots */}
        <View className="mt-6 px-4 pb-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Select Time
          </Text>
          {availability === undefined ? (
            <LoadingSpinner />
          ) : (
            <TimeSlotPicker
              slots={availability}
              selectedTime={selectedTime}
              onSelectTime={setSelectedTime}
            />
          )}
        </View>
      </ScrollView>

      {/* Continue Button */}
      <View className="p-4 border-t border-gray-100">
        <Button
          onPress={handleContinue}
          disabled={!selectedTime}
          size="lg"
        >
          Continue
        </Button>
      </View>
    </SafeAreaView>
  );
}
