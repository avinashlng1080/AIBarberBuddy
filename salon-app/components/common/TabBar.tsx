import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { cn } from "../../lib/utils";

interface TabItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface TabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onTabPress: (key: string) => void;
}

export function TabBar({ tabs, activeTab, onTabPress }: TabBarProps) {
  return (
    <View className="flex-row bg-white border-t border-gray-200">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;

        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            className="flex-1 items-center py-2"
            activeOpacity={0.7}
          >
            <View className="relative">
              <View
                className={cn(
                  "p-1",
                  isActive ? "text-primary-600" : "text-gray-400"
                )}
              >
                {React.cloneElement(tab.icon as React.ReactElement, {
                  color: isActive ? "#8B5CF6" : "#9CA3AF",
                })}
              </View>
              {tab.badge && tab.badge > 0 && (
                <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full items-center justify-center">
                  <Text className="text-[10px] text-white font-bold">
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text
              className={cn(
                "text-xs mt-1",
                isActive
                  ? "text-primary-600 font-medium"
                  : "text-gray-500"
              )}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
