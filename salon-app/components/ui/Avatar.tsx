import React from "react";
import { View, Image, Text } from "react-native";
import { cn } from "../../lib/utils";
import { getInitials } from "../../lib/utils";

interface AvatarProps {
  src?: string | null;
  firstName?: string;
  lastName?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function Avatar({
  src,
  firstName = "",
  lastName = "",
  size = "md",
  className,
}: AvatarProps) {
  const sizeStyles = {
    xs: "w-8 h-8",
    sm: "w-10 h-10",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  const textSizeStyles = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
    xl: "text-3xl",
  };

  const initials = getInitials(firstName, lastName);

  if (src) {
    return (
      <Image
        source={{ uri: src }}
        className={cn(
          "rounded-full bg-gray-200",
          sizeStyles[size],
          className
        )}
      />
    );
  }

  return (
    <View
      className={cn(
        "items-center justify-center rounded-full bg-primary-100",
        sizeStyles[size],
        className
      )}
    >
      <Text
        className={cn(
          "font-semibold text-primary-600",
          textSizeStyles[size]
        )}
      >
        {initials}
      </Text>
    </View>
  );
}
