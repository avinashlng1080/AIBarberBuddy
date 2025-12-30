import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Calendar, Clock, MapPin, MoreVertical } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { formatDate, formatTime, formatMUR, getStatusColor, getStatusLabel } from "../../lib/utils";
import type { AppointmentWithDetails } from "../../types";

interface AppointmentCardProps {
  appointment: AppointmentWithDetails;
  onPress: () => void;
  showActions?: boolean;
  onActionsPress?: () => void;
}

export function AppointmentCard({
  appointment,
  onPress,
  showActions = false,
  onActionsPress,
}: AppointmentCardProps) {
  const statusColor = getStatusColor(appointment.status);
  const statusLabel = getStatusLabel(appointment.status);

  return (
    <Card variant="elevated" padding="md" onPress={onPress}>
      <View className="flex-row items-start justify-between">
        <Badge
          variant={
            appointment.status === "confirmed"
              ? "success"
              : appointment.status === "pending"
                ? "warning"
                : appointment.status === "cancelled"
                  ? "error"
                  : "default"
          }
        >
          {statusLabel}
        </Badge>
        {showActions && (
          <TouchableOpacity
            onPress={onActionsPress}
            className="p-1 -mr-1 -mt-1"
          >
            <MoreVertical size={20} color="#6B7280" />
          </TouchableOpacity>
        )}
      </View>

      <View className="mt-3">
        <Text className="text-lg font-semibold text-gray-900">
          {appointment.service?.name}
        </Text>
        <Text className="text-primary-600 font-bold">
          {formatMUR(appointment.price)}
        </Text>
      </View>

      <View className="mt-4 flex-row items-center">
        <Avatar
          src={appointment.stylist?.user?.avatarUrl}
          firstName={appointment.stylist?.user?.firstName || ""}
          lastName={appointment.stylist?.user?.lastName || ""}
          size="sm"
        />
        <Text className="ml-2 text-gray-700">
          {appointment.stylist?.user?.firstName} {appointment.stylist?.user?.lastName}
        </Text>
      </View>

      <View className="mt-4 flex-row items-center gap-4">
        <View className="flex-row items-center">
          <Calendar size={16} color="#6B7280" />
          <Text className="ml-1 text-sm text-gray-500">
            {formatDate(appointment.startTime)}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Clock size={16} color="#6B7280" />
          <Text className="ml-1 text-sm text-gray-500">
            {formatTime(appointment.startTime)}
          </Text>
        </View>
      </View>

      {appointment.wasOffPeak && (
        <Badge variant="info" size="sm" className="mt-3">
          Off-peak booking
        </Badge>
      )}
    </Card>
  );
}

interface UpcomingAppointmentCardProps {
  appointment: AppointmentWithDetails;
  onPress: () => void;
}

export function UpcomingAppointmentCard({
  appointment,
  onPress,
}: UpcomingAppointmentCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="rounded-2xl bg-primary-600 p-4"
      activeOpacity={0.8}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-primary-100">Upcoming Appointment</Text>
        <Badge variant="default" className="bg-white/20">
          <Text className="text-white">{getStatusLabel(appointment.status)}</Text>
        </Badge>
      </View>

      <Text className="mt-2 text-xl font-bold text-white">
        {appointment.service?.name}
      </Text>

      <View className="mt-4 flex-row items-center">
        <Avatar
          src={appointment.stylist?.user?.avatarUrl}
          firstName={appointment.stylist?.user?.firstName || ""}
          lastName={appointment.stylist?.user?.lastName || ""}
          size="sm"
        />
        <Text className="ml-2 text-white">
          with {appointment.stylist?.user?.firstName}
        </Text>
      </View>

      <View className="mt-3 flex-row items-center gap-4">
        <View className="flex-row items-center">
          <Calendar size={16} color="#E9D5FF" />
          <Text className="ml-1 text-primary-100">
            {formatDate(appointment.startTime)}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Clock size={16} color="#E9D5FF" />
          <Text className="ml-1 text-primary-100">
            {formatTime(appointment.startTime)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
