import React, { useState } from "react";
import { View, Text, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { PriceBreakdown } from "../../../components/payment/PriceBreakdown";
import { PaymentMethodSelector } from "../../../components/payment/PaymentMethodSelector";
import { MIPSPaymentSheet } from "../../../components/payment/MIPSPaymentSheet";
import { formatMUR } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function PaymentScreen() {
  const router = useRouter();
  const { appointmentId, amount } = useLocalSearchParams<{
    appointmentId: string;
    amount: string;
  }>();

  const [selectedMethod, setSelectedMethod] = useState("card");
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [loading, setLoading] = useState(false);

  const createPayment = useMutation(api.payments.mutations.create);
  const updatePaymentStatus = useMutation(api.payments.mutations.updateStatus);

  const amountInCents = parseInt(amount || "0", 10);

  const handlePayNow = () => {
    setShowPaymentSheet(true);
  };

  const handlePaymentSuccess = async (orderId: string) => {
    setShowPaymentSheet(false);
    setLoading(true);

    try {
      // Update payment status
      await updatePaymentStatus({
        orderId,
        status: "completed",
      });

      Alert.alert(
        "Payment Successful!",
        "Your booking is now confirmed.",
        [
          {
            text: "View Booking",
            onPress: () =>
              router.replace(`/(client)/appointment/${appointmentId}`),
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update payment status");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentError = (error: string) => {
    setShowPaymentSheet(false);
    Alert.alert("Payment Failed", error);
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Processing payment..." />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack title="Payment" />

      <View className="flex-1 p-4">
        {/* Amount */}
        <Card variant="elevated" padding="lg" className="items-center mb-6">
          <Text className="text-gray-500">Amount to Pay</Text>
          <Text className="text-3xl font-bold text-gray-900 mt-1">
            {formatMUR(amountInCents)}
          </Text>
        </Card>

        {/* Payment Methods */}
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Select Payment Method
        </Text>
        <PaymentMethodSelector
          selectedMethod={selectedMethod}
          onSelect={setSelectedMethod}
        />
      </View>

      {/* Pay Button */}
      <View className="p-4 border-t border-gray-100">
        <Button onPress={handlePayNow} size="lg">
          Pay {formatMUR(amountInCents)}
        </Button>
      </View>

      {/* MIPS Payment Sheet */}
      <MIPSPaymentSheet
        visible={showPaymentSheet}
        onClose={() => setShowPaymentSheet(false)}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
        amount={amountInCents}
        appointmentId={appointmentId || ""}
      />
    </SafeAreaView>
  );
}
