import React from "react";
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X } from "lucide-react-native";
import { cn } from "../../lib/utils";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "full";
  showCloseButton?: boolean;
}

export function Modal({
  visible,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
}: ModalProps) {
  const sizeStyles = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    full: "w-full h-full",
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 items-center justify-center bg-black/50">
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <View
                className={cn(
                  "mx-4 rounded-2xl bg-white p-6",
                  size === "full" ? "flex-1 m-0 rounded-none" : sizeStyles[size]
                )}
              >
                {(title || showCloseButton) && (
                  <View className="mb-4 flex-row items-center justify-between">
                    {title && (
                      <Text className="text-xl font-bold text-gray-900">
                        {title}
                      </Text>
                    )}
                    {showCloseButton && (
                      <TouchableOpacity
                        onPress={onClose}
                        className="rounded-full p-2 -mr-2 active:bg-gray-100"
                      >
                        <X size={24} color="#6B7280" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
                {children}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}

interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "danger";
  loading?: boolean;
}

export function ConfirmModal({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} onClose={onClose} title={title} showCloseButton={false}>
      <Text className="mb-6 text-gray-600">{message}</Text>
      <View className="flex-row gap-3">
        <TouchableOpacity
          onPress={onClose}
          className="flex-1 items-center rounded-xl border border-gray-300 py-3"
          disabled={loading}
        >
          <Text className="font-semibold text-gray-700">{cancelText}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onConfirm}
          className={cn(
            "flex-1 items-center rounded-xl py-3",
            variant === "danger" ? "bg-red-500" : "bg-primary-600"
          )}
          disabled={loading}
        >
          <Text className="font-semibold text-white">{confirmText}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
