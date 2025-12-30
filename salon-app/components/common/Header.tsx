import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, Bell } from "lucide-react-native";
import { useRouter } from "expo-router";
import { cn } from "../../lib/utils";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  unreadCount?: number;
  rightContent?: React.ReactNode;
  transparent?: boolean;
  onNotificationsPress?: () => void;
}

export function Header({
  title,
  showBack = false,
  showNotifications = false,
  unreadCount = 0,
  rightContent,
  transparent = false,
  onNotificationsPress,
}: HeaderProps) {
  const router = useRouter();

  return (
    <SafeAreaView
      edges={["top"]}
      className={cn(
        "px-4 pb-2",
        transparent ? "bg-transparent" : "bg-white"
      )}
    >
      <View className="flex-row items-center justify-between h-12">
        {/* Left */}
        <View className="flex-row items-center flex-1">
          {showBack && (
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 -ml-2 rounded-full active:bg-gray-100"
            >
              <ChevronLeft size={24} color="#1F2937" />
            </TouchableOpacity>
          )}
        </View>

        {/* Center */}
        {title && (
          <Text className="text-lg font-bold text-gray-900 flex-2">
            {title}
          </Text>
        )}

        {/* Right */}
        <View className="flex-row items-center justify-end flex-1">
          {showNotifications && (
            <TouchableOpacity
              onPress={onNotificationsPress}
              className="p-2 rounded-full active:bg-gray-100 relative"
            >
              <Bell size={24} color="#1F2937" />
              {unreadCount > 0 && (
                <View className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full items-center justify-center">
                  <Text className="text-xs text-white font-bold">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          {rightContent}
        </View>
      </View>
    </SafeAreaView>
  );
}

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  return (
    <View className="px-4 py-2">
      <Text className="text-2xl font-bold text-gray-900">{title}</Text>
      {subtitle && (
        <Text className="text-gray-500 mt-1">{subtitle}</Text>
      )}
    </View>
  );
}
