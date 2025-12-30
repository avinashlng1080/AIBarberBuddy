import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Clock, MoreVertical, CheckCircle, XCircle, Play } from "lucide-react-native";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { formatTime, getStatusColor, getStatusLabel, formatMUR } from "../../lib/utils";
import type { AppointmentWithDetails, AppointmentStatus } from "../../types";

interface AppointmentRowProps {
  appointment: AppointmentWithDetails;
  onPress: () => void;
  onStatusChange?: (status: AppointmentStatus) => void;
  showQuickActions?: boolean;
}

export function AppointmentRow({
  appointment,
  onPress,
  onStatusChange,
  showQuickActions = false,
}: AppointmentRowProps) {
  const statusColor = getStatusColor(appointment.status);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 border border-gray-100"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center">
        {/* Time */}
        <View className="w-16">
          <Text className="text-lg font-bold text-gray-900">
            {formatTime(appointment.startTime)}
          </Text>
        </View>

        {/* Client info */}
        <View className="flex-1 flex-row items-center ml-3">
          <Avatar
            src={appointment.user?.avatarUrl}
            firstName={appointment.user?.firstName || ""}
            lastName={appointment.user?.lastName || ""}
            size="sm"
          />
          <View className="ml-3 flex-1">
            <Text className="font-medium text-gray-900">
              {appointment.user?.firstName} {appointment.user?.lastName}
            </Text>
            <Text className="text-sm text-gray-500" numberOfLines={1}>
              {appointment.service?.name}
            </Text>
          </View>
        </View>

        {/* Status & Price */}
        <View className="items-end">
          <Badge
            variant={
              appointment.status === "confirmed"
                ? "success"
                : appointment.status === "pending"
                  ? "warning"
                  : appointment.status === "in_progress"
                    ? "info"
                    : "default"
            }
            size="sm"
          >
            {getStatusLabel(appointment.status)}
          </Badge>
          <Text className="text-sm font-medium text-gray-900 mt-1">
            {formatMUR(appointment.price)}
          </Text>
        </View>
      </View>

      {/* Quick Actions */}
      {showQuickActions && onStatusChange && (
        <View className="flex-row justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
          {appointment.status === "pending" && (
            <TouchableOpacity
              onPress={() => onStatusChange("confirmed")}
              className="flex-row items-center px-3 py-1.5 rounded-lg bg-green-100"
            >
              <CheckCircle size={14} color="#059669" />
              <Text className="ml-1 text-sm font-medium text-green-700">Confirm</Text>
            </TouchableOpacity>
          )}
          {appointment.status === "confirmed" && (
            <TouchableOpacity
              onPress={() => onStatusChange("in_progress")}
              className="flex-row items-center px-3 py-1.5 rounded-lg bg-blue-100"
            >
              <Play size={14} color="#2563EB" />
              <Text className="ml-1 text-sm font-medium text-blue-700">Start</Text>
            </TouchableOpacity>
          )}
          {appointment.status === "in_progress" && (
            <TouchableOpacity
              onPress={() => onStatusChange("completed")}
              className="flex-row items-center px-3 py-1.5 rounded-lg bg-green-100"
            >
              <CheckCircle size={14} color="#059669" />
              <Text className="ml-1 text-sm font-medium text-green-700">Complete</Text>
            </TouchableOpacity>
          )}
          {(appointment.status === "pending" || appointment.status === "confirmed") && (
            <TouchableOpacity
              onPress={() => onStatusChange("cancelled")}
              className="flex-row items-center px-3 py-1.5 rounded-lg bg-red-100"
            >
              <XCircle size={14} color="#DC2626" />
              <Text className="ml-1 text-sm font-medium text-red-700">Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Stylist info */}
      <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100">
        <Text className="text-sm text-gray-500">Stylist:</Text>
        <Avatar
          src={appointment.stylist?.user?.avatarUrl}
          firstName={appointment.stylist?.user?.firstName || ""}
          lastName={appointment.stylist?.user?.lastName || ""}
          size="xs"
          className="ml-2"
        />
        <Text className="ml-2 text-sm text-gray-700">
          {appointment.stylist?.user?.firstName}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
