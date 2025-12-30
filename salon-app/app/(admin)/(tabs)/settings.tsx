import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Users,
  Scissors,
  BarChart2,
  Bell,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronRight,
  Building,
  Clock,
  Gift,
} from "lucide-react-native";
import { useAuth } from "../../../hooks/useAuth";
import { Avatar } from "../../../components/ui/Avatar";
import { Card } from "../../../components/ui/Card";
import { ScreenHeader } from "../../../components/common/Header";

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}

function MenuItem({ icon, title, subtitle, onPress, danger = false }: MenuItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center py-4 px-4"
      activeOpacity={0.7}
    >
      <View
        className={`w-10 h-10 rounded-full items-center justify-center ${
          danger ? "bg-red-100" : "bg-gray-100"
        }`}
      >
        {icon}
      </View>
      <View className="flex-1 ml-3">
        <Text className={`font-medium ${danger ? "text-red-600" : "text-gray-900"}`}>
          {title}
        </Text>
        {subtitle && <Text className="text-sm text-gray-500">{subtitle}</Text>}
      </View>
      <ChevronRight size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

export default function AdminSettingsScreen() {
  const router = useRouter();
  const { convexUser, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/");
        },
      },
    ]);
  };

  if (!convexUser) return null;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Settings" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile */}
        <View className="items-center py-6 px-4 bg-white">
          <Avatar
            src={convexUser.avatarUrl}
            firstName={convexUser.firstName}
            lastName={convexUser.lastName}
            size="xl"
          />
          <Text className="mt-4 text-xl font-bold text-gray-900">
            {convexUser.firstName} {convexUser.lastName}
          </Text>
          <Text className="text-gray-500">
            {convexUser.role === "owner" ? "Owner" : "Admin"}
          </Text>
        </View>

        {/* Salon Management */}
        <View className="mt-4">
          <Text className="px-4 py-2 text-sm font-medium text-gray-500">
            SALON MANAGEMENT
          </Text>
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<Building size={20} color="#6B7280" />}
              title="Salon Profile"
              subtitle="Update salon information"
              onPress={() => router.push("/(admin)/salon-profile")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Users size={20} color="#6B7280" />}
              title="Staff Management"
              subtitle="Manage stylists and staff"
              onPress={() => router.push("/(admin)/staff")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Scissors size={20} color="#6B7280" />}
              title="Services"
              subtitle="Manage services and pricing"
              onPress={() => router.push("/(admin)/services")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Clock size={20} color="#6B7280" />}
              title="Business Hours"
              subtitle="Set working hours"
              onPress={() => router.push("/(admin)/hours")}
            />
          </Card>
        </View>

        {/* Loyalty & Rewards */}
        <View className="mt-4">
          <Text className="px-4 py-2 text-sm font-medium text-gray-500">
            LOYALTY & REWARDS
          </Text>
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<Gift size={20} color="#6B7280" />}
              title="Rewards Program"
              subtitle="Manage tiers, badges, and rewards"
              onPress={() => router.push("/(admin)/rewards")}
            />
          </Card>
        </View>

        {/* Reports */}
        <View className="mt-4">
          <Text className="px-4 py-2 text-sm font-medium text-gray-500">
            REPORTS
          </Text>
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<BarChart2 size={20} color="#6B7280" />}
              title="Revenue Reports"
              onPress={() => router.push("/(admin)/reports/revenue")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<BarChart2 size={20} color="#6B7280" />}
              title="Analytics"
              onPress={() => router.push("/(admin)/reports/analytics")}
            />
          </Card>
        </View>

        {/* Other */}
        <View className="mt-4">
          <Text className="px-4 py-2 text-sm font-medium text-gray-500">
            OTHER
          </Text>
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<Bell size={20} color="#6B7280" />}
              title="Notifications"
              onPress={() => router.push("/(admin)/notifications")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<CreditCard size={20} color="#6B7280" />}
              title="Payment Settings"
              onPress={() => router.push("/(admin)/payments")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<HelpCircle size={20} color="#6B7280" />}
              title="Help & Support"
              onPress={() => router.push("/(admin)/support")}
            />
          </Card>
        </View>

        {/* Sign Out */}
        <View className="mt-4 mb-8">
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<LogOut size={20} color="#EF4444" />}
              title="Sign Out"
              onPress={handleSignOut}
              danger
            />
          </Card>
        </View>

        <Text className="text-center text-sm text-gray-400 mb-8">
          Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
