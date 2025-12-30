import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useServiceById, useStylistById, useBooking } from "../../../hooks/useBooking";
import { useLoyalty } from "../../../hooks/useLoyalty";
import { useAuth } from "../../../hooks/useAuth";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { BookingSummary } from "../../../components/booking/BookingSummary";
import { isOffPeakTime } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function ConfirmBookingScreen() {
  const router = useRouter();
  const { serviceId, stylistId, date, time } = useLocalSearchParams<{
    serviceId: string;
    stylistId: string;
    date: string;
    time: string;
  }>();

  const { convexUser } = useAuth();
  const { bookingState, setService, setStylist, setDateTime, setNotes, confirmBooking } =
    useBooking();
  const { summary } = useLoyalty();

  const service = useServiceById(serviceId as Id<"services">);
  const stylist = useStylistById(stylistId as Id<"stylists">);

  const [notes, setNotesValue] = useState("");
  const [loading, setLoading] = useState(false);

  // Set booking state
  React.useEffect(() => {
    if (serviceId && stylistId && date && time) {
      setService(serviceId as Id<"services">);
      setStylist(stylistId as Id<"stylists">);
      setDateTime(date, time);
    }
  }, [serviceId, stylistId, date, time]);

  if (!service || !stylist || !convexUser) {
    return <LoadingSpinner fullScreen />;
  }

  // Calculate pricing
  const originalPrice = service.basePrice;
  let discountAmount = 0;
  let discountReason = "";

  // Apply tier discount
  if (summary?.tier && summary.tier.discountPercent > 0) {
    discountAmount = Math.floor((originalPrice * summary.tier.discountPercent) / 100);
    discountReason = `${summary.tier.name} member (${summary.tier.discountPercent}% off)`;
  }

  const finalPrice = originalPrice - discountAmount;

  // Calculate points
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const dateTime = new Date(year, month - 1, day, hour, minute);
  const isOffPeak = isOffPeakTime(dateTime);

  let pointsToEarn = service.pointsEarned;
  if (isOffPeak && service.isOffPeakEligible) {
    pointsToEarn += 40;
  }

  const handleConfirmBooking = async () => {
    setLoading(true);
    setNotes(notes);

    try {
      const result = await confirmBooking();
      Alert.alert(
        "Booking Confirmed!",
        "Your appointment has been booked successfully.",
        [
          {
            text: "View Booking",
            onPress: () => router.replace(`/(client)/appointment/${result.appointmentId}`),
          },
          {
            text: "Done",
            onPress: () => router.replace("/(client)/(tabs)/bookings"),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack title="Confirm Booking" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          {/* Booking Summary */}
          <BookingSummary
            service={service}
            stylist={stylist as any}
            date={date}
            time={time}
            originalPrice={originalPrice}
            discountAmount={discountAmount}
            discountReason={discountReason}
            finalPrice={finalPrice}
            pointsToEarn={pointsToEarn}
          />

          {/* Notes */}
          <View className="mt-6">
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Additional Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotesValue}
              placeholder="Any special requests or notes for your stylist..."
              multiline
              numberOfLines={4}
              className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
              textAlignVertical="top"
            />
          </View>

          {/* Cancellation Policy */}
          <Card variant="outlined" padding="md" className="mt-6 bg-gray-50">
            <Text className="font-semibold text-gray-900 mb-2">
              Cancellation Policy
            </Text>
            <Text className="text-sm text-gray-600">
              Free cancellation up to 24 hours before your appointment.
              Cancellations within 24 hours may be subject to a fee.
            </Text>
          </Card>
        </View>
      </ScrollView>

      {/* Confirm Button */}
      <View className="p-4 border-t border-gray-100">
        <Button
          onPress={handleConfirmBooking}
          loading={loading}
          size="lg"
        >
          Confirm Booking
        </Button>
      </View>
    </SafeAreaView>
  );
}
