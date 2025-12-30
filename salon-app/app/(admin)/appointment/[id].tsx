import React, { useState } from "react";
import { View, Text, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MessageSquare,
  CheckCircle,
  XCircle,
  Play,
} from "lucide-react-native";
import { useAppointmentById } from "../../../hooks/useBooking";
import { useAdminAppointments } from "../../../hooks/useAdmin";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { Modal } from "../../../components/ui/Modal";
import {
  formatDate,
  formatTime,
  formatMUR,
  getStatusLabel,
  formatPhone,
} from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";
import type { AppointmentStatus } from "../../../types";

export default function AdminAppointmentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const appointment = useAppointmentById(id as Id<"appointments">);
  const { updateStatus, markOnTime } = useAdminAppointments();

  const [showNotesModal, setShowNotesModal] = useState(false);
  const [stylistNotes, setStylistNotes] = useState("");
  const [loading, setLoading] = useState(false);

  if (!appointment) {
    return <LoadingSpinner fullScreen />;
  }

  const handleStatusChange = async (status: AppointmentStatus) => {
    setLoading(true);
    try {
      await updateStatus(id as Id<"appointments">, status, stylistNotes || undefined);
      if (status === "completed") {
        Alert.alert("Success", "Appointment marked as completed!");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkOnTime = async (wasOnTime: boolean) => {
    try {
      await markOnTime(id as Id<"appointments">, wasOnTime);
      Alert.alert(
        "Success",
        wasOnTime
          ? "Client marked as on-time! Bonus points awarded."
          : "Client marked as late."
      );
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update");
    }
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
                    : appointment.status === "in_progress"
                      ? "info"
                      : appointment.status === "completed"
                        ? "success"
                        : "error"
              }
              size="md"
            >
              {getStatusLabel(appointment.status)}
            </Badge>
          </View>

          {/* Client */}
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center">
              <Avatar
                src={appointment.user?.avatarUrl}
                firstName={appointment.user?.firstName || ""}
                lastName={appointment.user?.lastName || ""}
                size="lg"
              />
              <View className="ml-4 flex-1">
                <Text className="text-lg font-semibold text-gray-900">
                  {appointment.user?.firstName} {appointment.user?.lastName}
                </Text>
                <View className="flex-row items-center mt-1">
                  <Mail size={14} color="#6B7280" />
                  <Text className="ml-2 text-gray-500">
                    {appointment.user?.email}
                  </Text>
                </View>
                {appointment.user?.phone && (
                  <View className="flex-row items-center mt-1">
                    <Phone size={14} color="#6B7280" />
                    <Text className="ml-2 text-gray-500">
                      {formatPhone(appointment.user.phone)}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </Card>

          {/* Service */}
          <Card variant="outlined" padding="md" className="mb-4">
            <Text className="text-xl font-bold text-gray-900">
              {appointment.service?.name}
            </Text>
            <Text className="text-2xl font-bold text-primary-600 mt-2">
              {formatMUR(appointment.price)}
            </Text>
            {appointment.tipAmount && (
              <Text className="text-green-600 mt-1">
                Tip: {formatMUR(appointment.tipAmount)}
              </Text>
            )}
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
          </Card>

          {/* Stylist */}
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center">
              <Avatar
                src={appointment.stylist?.user?.avatarUrl}
                firstName={appointment.stylist?.user?.firstName || ""}
                lastName={appointment.stylist?.user?.lastName || ""}
                size="md"
              />
              <View className="ml-3">
                <Text className="text-sm text-gray-500">Stylist</Text>
                <Text className="font-semibold text-gray-900">
                  {appointment.stylist?.user?.firstName}{" "}
                  {appointment.stylist?.user?.lastName}
                </Text>
              </View>
            </View>
          </Card>

          {/* Notes */}
          {appointment.clientNotes && (
            <Card variant="outlined" padding="md" className="mb-4">
              <View className="flex-row items-start">
                <MessageSquare size={20} color="#6B7280" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-gray-500 mb-1">Client Notes</Text>
                  <Text className="text-gray-900">{appointment.clientNotes}</Text>
                </View>
              </View>
            </Card>
          )}

          {appointment.stylistNotes && (
            <Card variant="outlined" padding="md" className="mb-4">
              <View className="flex-row items-start">
                <MessageSquare size={20} color="#8B5CF6" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm text-gray-500 mb-1">Stylist Notes</Text>
                  <Text className="text-gray-900">{appointment.stylistNotes}</Text>
                </View>
              </View>
            </Card>
          )}

          {/* On-Time Check */}
          {appointment.status === "in_progress" &&
            appointment.wasOnTime === undefined && (
              <Card variant="outlined" padding="md" className="mb-4 bg-blue-50">
                <Text className="font-medium text-gray-900 mb-3">
                  Did the client arrive on time?
                </Text>
                <View className="flex-row gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() => handleMarkOnTime(true)}
                    className="flex-1"
                  >
                    Yes, on time
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={() => handleMarkOnTime(false)}
                    className="flex-1"
                  >
                    No, late
                  </Button>
                </View>
              </Card>
            )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View className="p-4 border-t border-gray-100">
        <View className="gap-3">
          {appointment.status === "pending" && (
            <View className="flex-row gap-3">
              <Button
                variant="primary"
                onPress={() => handleStatusChange("confirmed")}
                loading={loading}
                className="flex-1"
                leftIcon={<CheckCircle size={18} color="white" />}
              >
                Confirm
              </Button>
              <Button
                variant="danger"
                onPress={() => handleStatusChange("cancelled")}
                loading={loading}
                className="flex-1"
                leftIcon={<XCircle size={18} color="white" />}
              >
                Cancel
              </Button>
            </View>
          )}

          {appointment.status === "confirmed" && (
            <Button
              variant="primary"
              onPress={() => handleStatusChange("in_progress")}
              loading={loading}
              leftIcon={<Play size={18} color="white" />}
            >
              Start Appointment
            </Button>
          )}

          {appointment.status === "in_progress" && (
            <Button
              variant="primary"
              onPress={() => setShowNotesModal(true)}
              loading={loading}
              leftIcon={<CheckCircle size={18} color="white" />}
            >
              Complete Appointment
            </Button>
          )}
        </View>
      </View>

      {/* Notes Modal */}
      <Modal
        visible={showNotesModal}
        onClose={() => setShowNotesModal(false)}
        title="Complete Appointment"
      >
        <View className="gap-4">
          <Text className="text-gray-600">
            Add any notes about this appointment (optional):
          </Text>
          <TextInput
            value={stylistNotes}
            onChangeText={setStylistNotes}
            placeholder="E.g., Client requested shorter layers..."
            multiline
            numberOfLines={4}
            className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
            textAlignVertical="top"
          />
          <Button
            onPress={() => {
              setShowNotesModal(false);
              handleStatusChange("completed");
            }}
            loading={loading}
          >
            Complete Appointment
          </Button>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
