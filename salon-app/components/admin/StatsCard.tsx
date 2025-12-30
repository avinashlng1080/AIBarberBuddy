import React from "react";
import { View, Text } from "react-native";
import { TrendingUp, TrendingDown } from "lucide-react-native";
import { Card } from "../ui/Card";
import { cn } from "../../lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "primary" | "success" | "warning";
}

export function StatsCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = "default",
}: StatsCardProps) {
  const variantStyles = {
    default: "bg-white",
    primary: "bg-primary-600",
    success: "bg-green-500",
    warning: "bg-amber-500",
  };

  const textVariantStyles = {
    default: {
      title: "text-gray-500",
      value: "text-gray-900",
      subtitle: "text-gray-400",
    },
    primary: {
      title: "text-primary-100",
      value: "text-white",
      subtitle: "text-primary-200",
    },
    success: {
      title: "text-green-100",
      value: "text-white",
      subtitle: "text-green-200",
    },
    warning: {
      title: "text-amber-100",
      value: "text-white",
      subtitle: "text-amber-200",
    },
  };

  const colors = textVariantStyles[variant];

  return (
    <Card
      variant={variant === "default" ? "elevated" : undefined}
      padding="md"
      className={variantStyles[variant]}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className={cn("text-sm font-medium", colors.title)}>
            {title}
          </Text>
          <Text className={cn("text-2xl font-bold mt-1", colors.value)}>
            {typeof value === "number" ? value.toLocaleString() : value}
          </Text>
          {subtitle && (
            <Text className={cn("text-sm mt-1", colors.subtitle)}>
              {subtitle}
            </Text>
          )}
        </View>
        {icon && (
          <View
            className={cn(
              "p-2 rounded-xl",
              variant === "default" ? "bg-primary-100" : "bg-white/20"
            )}
          >
            {icon}
          </View>
        )}
      </View>

      {trend && (
        <View className="flex-row items-center mt-3">
          {trend.isPositive ? (
            <TrendingUp size={16} color={variant === "default" ? "#10B981" : "#FFFFFF"} />
          ) : (
            <TrendingDown size={16} color={variant === "default" ? "#EF4444" : "#FFFFFF"} />
          )}
          <Text
            className={cn(
              "ml-1 text-sm font-medium",
              variant === "default"
                ? trend.isPositive
                  ? "text-green-600"
                  : "text-red-600"
                : "text-white"
            )}
          >
            {trend.value}%
          </Text>
          <Text
            className={cn(
              "ml-1 text-sm",
              variant === "default" ? "text-gray-400" : "text-white/70"
            )}
          >
            vs last period
          </Text>
        </View>
      )}
    </Card>
  );
}
