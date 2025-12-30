import React, { forwardRef } from "react";
import {
  TextInput,
  View,
  Text,
  TextInputProps,
} from "react-native";
import { cn } from "../../lib/utils";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, ...props }, ref) => {
    return (
      <View className="w-full">
        {label && (
          <Text className="mb-2 text-sm font-medium text-gray-700">
            {label}
          </Text>
        )}
        <View
          className={cn(
            "flex-row items-center rounded-xl border bg-white px-4",
            error ? "border-red-500" : "border-gray-200",
            props.editable === false && "bg-gray-100"
          )}
        >
          {leftIcon && <View className="mr-3">{leftIcon}</View>}
          <TextInput
            ref={ref}
            className={cn(
              "flex-1 py-3 text-base text-gray-900",
              className
            )}
            placeholderTextColor="#9CA3AF"
            {...props}
          />
          {rightIcon && <View className="ml-3">{rightIcon}</View>}
        </View>
        {error && (
          <Text className="mt-1 text-sm text-red-500">{error}</Text>
        )}
        {hint && !error && (
          <Text className="mt-1 text-sm text-gray-500">{hint}</Text>
        )}
      </View>
    );
  }
);

Input.displayName = "Input";
