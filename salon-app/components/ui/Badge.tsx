import React from "react";
import { View, Text } from "react-native";
import { cn } from "../../lib/utils";

interface BadgeProps {
  variant?: "default" | "success" | "warning" | "error" | "info" | "outline";
  size?: "sm" | "md";
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = "default",
  size = "md",
  children,
  className,
}: BadgeProps) {
  const baseStyles = "self-start rounded-full";

  const variantStyles = {
    default: "bg-gray-100",
    success: "bg-green-100",
    warning: "bg-amber-100",
    error: "bg-red-100",
    info: "bg-blue-100",
    outline: "border border-gray-300 bg-transparent",
  };

  const textVariantStyles = {
    default: "text-gray-700",
    success: "text-green-700",
    warning: "text-amber-700",
    error: "text-red-700",
    info: "text-blue-700",
    outline: "text-gray-700",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5",
    md: "px-3 py-1",
  };

  const textSizeStyles = {
    sm: "text-xs",
    md: "text-sm",
  };

  return (
    <View
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      <Text
        className={cn(
          "font-medium",
          textVariantStyles[variant],
          textSizeStyles[size]
        )}
      >
        {children}
      </Text>
    </View>
  );
}
