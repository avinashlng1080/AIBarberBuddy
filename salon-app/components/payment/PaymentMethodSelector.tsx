import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { CreditCard, Check } from "lucide-react-native";
import { cn } from "../../lib/utils";

interface PaymentMethod {
  id: string;
  name: string;
  icon?: string;
  type: "card" | "mobile" | "bank";
}

const paymentMethods: PaymentMethod[] = [
  { id: "card", name: "Credit/Debit Card", type: "card" },
  { id: "mcb_juice", name: "MCB Juice", type: "mobile" },
  { id: "pop", name: "POP (Bank One)", type: "mobile" },
  { id: "myt_money", name: "MyT Money", type: "mobile" },
  { id: "blink", name: "Blink", type: "mobile" },
];

interface PaymentMethodSelectorProps {
  selectedMethod: string;
  onSelect: (methodId: string) => void;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelect,
}: PaymentMethodSelectorProps) {
  return (
    <View className="gap-2">
      {paymentMethods.map((method) => {
        const isSelected = selectedMethod === method.id;

        return (
          <TouchableOpacity
            key={method.id}
            onPress={() => onSelect(method.id)}
            className={cn(
              "flex-row items-center rounded-xl border-2 p-4",
              isSelected
                ? "border-primary-600 bg-primary-50"
                : "border-gray-200 bg-white"
            )}
            activeOpacity={0.7}
          >
            <View
              className={cn(
                "w-10 h-10 rounded-lg items-center justify-center",
                isSelected ? "bg-primary-100" : "bg-gray-100"
              )}
            >
              {method.icon ? (
                <Image
                  source={{ uri: method.icon }}
                  className="w-6 h-6"
                />
              ) : (
                <CreditCard
                  size={20}
                  color={isSelected ? "#8B5CF6" : "#6B7280"}
                />
              )}
            </View>

            <View className="ml-3 flex-1">
              <Text
                className={cn(
                  "font-medium",
                  isSelected ? "text-primary-600" : "text-gray-900"
                )}
              >
                {method.name}
              </Text>
              <Text className="text-sm text-gray-500">
                {method.type === "card"
                  ? "Visa, Mastercard"
                  : method.type === "mobile"
                    ? "Mobile wallet"
                    : "Bank transfer"}
              </Text>
            </View>

            {isSelected && (
              <View className="rounded-full bg-primary-600 p-1">
                <Check size={16} color="white" />
              </View>
            )}
          </TouchableOpacity>
        );
      })}

      <Text className="text-xs text-center text-gray-400 mt-2">
        Payments are processed securely via MIPS Mauritius
      </Text>
    </View>
  );
}
