import React, { useState } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import { WebView } from "react-native-webview";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { formatMUR, generateOrderId } from "../../lib/utils";

interface MIPSPaymentSheetProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
  onError: (error: string) => void;
  amount: number;
  appointmentId: string;
}

export function MIPSPaymentSheet({
  visible,
  onClose,
  onSuccess,
  onError,
  amount,
  appointmentId,
}: MIPSPaymentSheetProps) {
  const [paymentZoneHtml, setPaymentZoneHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string>("");

  const createPaymentZone = useAction(api.payments.mips.createPaymentZone);

  const initializePayment = async () => {
    setLoading(true);
    try {
      const newOrderId = generateOrderId();
      setOrderId(newOrderId);

      const result = await createPaymentZone({
        orderId: newOrderId,
        amount: amount, // Amount in cents
        redirectUrl: `salonapp://payment-complete?orderId=${newOrderId}`,
        language: "EN",
      });

      if (result.success && result.paymentZoneHtml) {
        setPaymentZoneHtml(result.paymentZoneHtml);
      } else {
        onError(result.error || "Failed to initialize payment");
      }
    } catch (error) {
      onError("Payment initialization failed");
    } finally {
      setLoading(false);
    }
  };

  const handleNavigationChange = (event: { url: string }) => {
    // Check if redirected back to our app
    if (event.url.includes("payment-complete")) {
      const url = new URL(event.url);
      const status = url.searchParams.get("status");

      if (status === "success") {
        onSuccess(orderId);
      } else {
        onError("Payment failed or was cancelled");
      }
    }
  };

  React.useEffect(() => {
    if (visible && !paymentZoneHtml) {
      initializePayment();
    }
  }, [visible]);

  React.useEffect(() => {
    if (!visible) {
      setPaymentZoneHtml(null);
    }
  }, [visible]);

  return (
    <Modal visible={visible} onClose={onClose} title="Complete Payment" size="full">
      <View className="flex-1">
        <View className="p-4 bg-gray-100 rounded-xl mb-4">
          <Text className="text-center text-gray-600">Amount to pay</Text>
          <Text className="text-center text-2xl font-bold text-gray-900">
            {formatMUR(amount)}
          </Text>
        </View>

        {loading && (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#8B5CF6" />
            <Text className="mt-4 text-gray-500">Initializing payment...</Text>
          </View>
        )}

        {paymentZoneHtml && (
          <View className="flex-1 rounded-xl overflow-hidden border border-gray-200">
            <WebView
              source={{ html: paymentZoneHtml }}
              onNavigationStateChange={handleNavigationChange}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              renderLoading={() => (
                <View className="absolute inset-0 items-center justify-center bg-white">
                  <ActivityIndicator size="large" color="#8B5CF6" />
                </View>
              )}
            />
          </View>
        )}

        <View className="mt-4">
          <Button variant="ghost" onPress={onClose}>
            Cancel Payment
          </Button>
        </View>
      </View>
    </Modal>
  );
}
