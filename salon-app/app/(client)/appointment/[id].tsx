import React, { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Calendar, Clock, User, MapPin, MessageSquare, X } from "lucide-react-native";
import { useAppointmentById, useAppointments } from "../../../hooks/useBooking";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { ConfirmModal } from "../../../components/ui/Modal";
import { formatDate, formatTime, formatMUR, getStatusLabel, getStatusColor } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function AppointmentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const appointment = useAppointmentById(id as Id<"appointments">);
  const { cancel } = useAppointments();

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!appointment) {
    return <LoadingSpinner fullScreen />;
  }

  const isPast = appointment.startTime < Date.now();
  const canCancel =
    !isPast &&
    (appointment.status === "pending" || appointment.status === "confirmed");
  const canReschedule = canCancel;
  const canReview =
    appointment.status === "completed" && !appointment.wasOnTime;

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancel(id as Id<"appointments">);
      setShowCancelModal(false);
      Alert.alert("Appointment Cancelled", "Your appointment has been cancelled.");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to cancel appointment");
    } finally {
      setCancelling(false);
    }
  };

  const handleReschedule = () => {
    router.push({
      pathname: "/(client)/booking/select-datetime",
      params: {
        serviceId: appointment.serviceId,
        stylistId: appointment.stylistId,
        rescheduleId: id,
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack title="Appointment Details" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          {/* Status */}
          <View className="items-center mb-6">
            <Badge
              variant={
                appointment.status === "confirmed"
                  ? "success"
                  : appointment.status === "pending"
                    ? "warning"
                    : appointment.status === "completed"
                      ? "success"
                      : "error"
              }
              size="md"
            >
              {getStatusLabel(appointment.status)}
            </Badge>
          </View>

          {/* Service */}
          <Card variant="outlined" padding="lg" className="mb-4">
            <Text className="text-xl font-bold text-gray-900">
              {appointment.service?.name}
            </Text>
            <Text className="text-2xl font-bold text-primary-600 mt-2">
              {formatMUR(appointment.price)}
            </Text>

            {appointment.discountApplied && (
              <View className="mt-2 flex-row items-center">
                <Text className="text-green-600">
                  Discount: {formatMUR(appointment.discountApplied)}
                </Text>
                {appointment.discountReason && (
                  <Text className="text-green-600 ml-2">
                    ({appointment.discountReason})
                  </Text>
                )}
              </View>
            )}

            {appointment.pointsEarned && (
              <Text className="text-amber-600 mt-2">
                +{appointment.pointsEarned} points earned
              </Text>
            )}
          </Card>

          {/* Stylist */}
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center">
              <Avatar
                src={appointment.stylist?.user?.avatarUrl}
                firstName={appointment.stylist?.user?.firstName || ""}
                lastName={appointment.stylist?.user?.lastName || ""}
                size="lg"
              />
              <View className="ml-4 flex-1">
                <Text className="text-sm text-gray-500">Your Stylist</Text>
                <Text className="text-lg font-semibold text-gray-900">
                  {appointment.stylist?.user?.firstName}{" "}
                  {appointment.stylist?.user?.lastName}
                </Text>
              </View>
            </View>
          </Card>

          {/* Date & Time */}
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center mb-3">
              <Calendar size={20} color="#6B7280" />
              <Text className="ml-3 text-gray-900">
                {formatDate(appointment.startTime)}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Clock size={20} color="#6B7280" />
              <Text className="ml-3 text-gray-900">
                {formatTime(appointment.startTime)} -{" "}
                {formatTime(appointment.endTime)}
              </Text>
            </View>
            {appointment.wasOffPeak && (
              <Badge variant="info" size="sm" className="mt-3">
                Off-peak booking (+40 bonus points)
              </Badge>
            )}
          </Card>

          {/* Notes */}
          {appointment.clientNotes && (
            <Card variant="outlined" padding="md" className="mb-4">
              <View className="flex-row items-start">
                <MessageSquare size={20} color="#6B7280" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-gray-500 mb-1">Your Notes</Text>
                  <Text className="text-gray-900">{appointment.clientNotes}</Text>
                </View>
              </View>
            </Card>
          )}

          {/* Stylist Notes */}
          {appointment.stylistNotes && (
            <Card variant="outlined" padding="md" className="mb-4">
              <View className="flex-row items-start">
                <MessageSquare size={20} color="#6B7280" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-gray-500 mb-1">Stylist Notes</Text>
                  <Text className="text-gray-900">{appointment.stylistNotes}</Text>
                </View>
              </View>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Actions */}
      {(canCancel || canReschedule || canReview) && (
        <View className="p-4 border-t border-gray-100">
          <View className="gap-3">
            {canReschedule && (
              <Button onPress={handleReschedule} variant="outline">
                Reschedule
              </Button>
            )}
            {canCancel && (
              <Button
                onPress={() => setShowCancelModal(true)}
                variant="danger"
              >
                Cancel Appointment
              </Button>
            )}
            {canReview && (
              <Button
                onPress={() =>
                  router.push(`/(client)/review/${id}`)
                }
              >
                Leave Review
              </Button>
            )}
          </View>
        </View>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancel}
        title="Cancel Appointment?"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        confirmText="Cancel Appointment"
        cancelText="Keep Appointment"
        variant="danger"
        loading={cancelling}
      />
    </SafeAreaView>
  );
}
