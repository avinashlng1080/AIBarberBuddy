import React from "react";
import { View, TouchableOpacity, ViewProps } from "react-native";
import { cn } from "../../lib/utils";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "sm" | "md" | "lg";
  onPress?: () => void;
}

export function Card({
  variant = "default",
  padding = "md",
  onPress,
  className,
  children,
  ...props
}: CardProps) {
  const baseStyles = "rounded-2xl bg-white";

  const variantStyles = {
    default: "",
    elevated: "shadow-lg shadow-black/10",
    outlined: "border border-gray-200",
  };

  const paddingStyles = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  const content = (
    <View
      className={cn(
        baseStyles,
        variantStyles[variant],
        paddingStyles[padding],
        className
      )}
      {...props}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

export function CardHeader({
  className,
  children,
  ...props
}: ViewProps) {
  return (
    <View className={cn("mb-3", className)} {...props}>
      {children}
    </View>
  );
}

export function CardTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <View className={cn("text-lg font-bold text-gray-900", className)}>
      {children}
    </View>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: ViewProps) {
  return (
    <View className={cn("", className)} {...props}>
      {children}
    </View>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: ViewProps) {
  return (
    <View className={cn("mt-4 pt-4 border-t border-gray-100", className)} {...props}>
      {children}
    </View>
  );
}
