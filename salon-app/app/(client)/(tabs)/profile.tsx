import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  User,
  Bell,
  CreditCard,
  Star,
  HelpCircle,
  LogOut,
  ChevronRight,
  Settings,
  Heart,
  Share2,
} from "lucide-react-native";
import { useAuth } from "../../../hooks/useAuth";
import { Avatar } from "../../../components/ui/Avatar";
import { Card } from "../../../components/ui/Card";
import { PointsBadge } from "../../../components/gamification/PointsBadge";
import { StreakIndicator } from "../../../components/gamification/StreakIndicator";
import { ScreenHeader } from "../../../components/common/Header";

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  rightContent?: React.ReactNode;
  danger?: boolean;
}

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  rightContent,
  danger = false,
}: MenuItemProps) {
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
      {rightContent || <ChevronRight size={20} color="#9CA3AF" />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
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

  if (!convexUser) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Profile" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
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
          <Text className="text-gray-500">{convexUser.email}</Text>

          <View className="flex-row items-center gap-3 mt-4">
            <PointsBadge points={convexUser.loyaltyPoints} />
            <StreakIndicator currentStreak={convexUser.currentStreak} />
          </View>
        </View>

        {/* Menu Sections */}
        <View className="mt-4">
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<User size={20} color="#6B7280" />}
              title="Edit Profile"
              subtitle="Update your information"
              onPress={() => router.push("/edit-profile")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Bell size={20} color="#6B7280" />}
              title="Notifications"
              subtitle="Manage notification preferences"
              onPress={() => router.push("/notification-settings")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Heart size={20} color="#6B7280" />}
              title="Preferred Stylist"
              subtitle="Set your favorite stylist"
              onPress={() => router.push("/preferred-stylist")}
            />
          </Card>
        </View>

        <View className="mt-4">
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<CreditCard size={20} color="#6B7280" />}
              title="Payment Methods"
              subtitle="Manage your cards"
              onPress={() => router.push("/payment-methods")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Star size={20} color="#6B7280" />}
              title="My Reviews"
              subtitle="View your reviews"
              onPress={() => router.push("/my-reviews")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Share2 size={20} color="#6B7280" />}
              title="Refer a Friend"
              subtitle="Earn 200 points per referral"
              onPress={() => router.push("/referrals")}
            />
          </Card>
        </View>

        <View className="mt-4">
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<HelpCircle size={20} color="#6B7280" />}
              title="Help & Support"
              onPress={() => router.push("/support")}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <MenuItem
              icon={<Settings size={20} color="#6B7280" />}
              title="Settings"
              onPress={() => router.push("/settings")}
            />
          </Card>
        </View>

        <View className="mt-4 mb-8">
          <Card variant="outlined" padding="none" className="mx-4">
            <MenuItem
              icon={<LogOut size={20} color="#EF4444" />}
              title="Sign Out"
              onPress={handleSignOut}
              danger
              rightContent={null}
            />
          </Card>
        </View>

        {/* App Version */}
        <Text className="text-center text-sm text-gray-400 mb-8">
          Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
