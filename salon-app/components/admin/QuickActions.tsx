import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import {
  Plus,
  Users,
  Calendar,
  BarChart2,
  Settings,
  Scissors,
} from "lucide-react-native";

interface QuickAction {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  onPress: () => void;
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export function QuickActions({ actions }: QuickActionsProps) {
  return (
    <View className="flex-row flex-wrap gap-3">
      {actions.map((action) => (
        <TouchableOpacity
          key={action.id}
          onPress={action.onPress}
          className="rounded-2xl p-4 flex-1 min-w-[100px]"
          style={{ backgroundColor: action.bgColor }}
          activeOpacity={0.7}
        >
          <View
            className="w-10 h-10 rounded-xl items-center justify-center mb-2"
            style={{ backgroundColor: action.color + "30" }}
          >
            {action.icon}
          </View>
          <Text className="text-sm font-medium text-gray-900">
            {action.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

interface AdminQuickActionsProps {
  onNewAppointment: () => void;
  onViewClients: () => void;
  onViewSchedule: () => void;
  onViewReports: () => void;
}

export function AdminQuickActions({
  onNewAppointment,
  onViewClients,
  onViewSchedule,
  onViewReports,
}: AdminQuickActionsProps) {
  const actions: QuickAction[] = [
    {
      id: "new-appointment",
      title: "New Booking",
      icon: <Plus size={20} color="#8B5CF6" />,
      color: "#8B5CF6",
      bgColor: "#F3E8FF",
      onPress: onNewAppointment,
    },
    {
      id: "clients",
      title: "Clients",
      icon: <Users size={20} color="#10B981" />,
      color: "#10B981",
      bgColor: "#D1FAE5",
      onPress: onViewClients,
    },
    {
      id: "schedule",
      title: "Schedule",
      icon: <Calendar size={20} color="#F59E0B" />,
      color: "#F59E0B",
      bgColor: "#FEF3C7",
      onPress: onViewSchedule,
    },
    {
      id: "reports",
      title: "Reports",
      icon: <BarChart2 size={20} color="#3B82F6" />,
      color: "#3B82F6",
      bgColor: "#DBEAFE",
      onPress: onViewReports,
    },
  ];

  return <QuickActions actions={actions} />;
}
