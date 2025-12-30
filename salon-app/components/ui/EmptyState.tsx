import React from "react";
import { View, Text } from "react-native";
import { Button } from "./Button";
import { cn } from "../../lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <View className={cn("items-center justify-center py-12 px-6", className)}>
      {icon && (
        <View className="mb-4 rounded-full bg-gray-100 p-4">{icon}</View>
      )}
      <Text className="text-center text-lg font-semibold text-gray-900">
        {title}
      </Text>
      {description && (
        <Text className="mt-2 text-center text-gray-500">{description}</Text>
      )}
      {actionLabel && onAction && (
        <View className="mt-6">
          <Button onPress={onAction}>{actionLabel}</Button>
        </View>
      )}
    </View>
  );
}
