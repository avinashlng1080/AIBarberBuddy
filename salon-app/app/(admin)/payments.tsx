import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CreditCard, Banknote, DollarSign, Shield } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Header } from "../../components/common/Header";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

export default function PaymentSettingsScreen() {
  const salon = useQuery(api.salon.queries.get);
  const updatePaymentSettings = useMutation(api.salon.mutations.updatePaymentSettings);

  const [mipsEnabled, setMipsEnabled] = useState(true);
  const [cashEnabled, setCashEnabled] = useState(true);
  const [mipsOutletId, setMipsOutletId] = useState("");
  const [mipsApiKey, setMipsApiKey] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (salon?.paymentSettings) {
      setMipsEnabled(salon.paymentSettings.mipsEnabled ?? true);
      setCashEnabled(salon.paymentSettings.cashEnabled ?? true);
      setMipsOutletId(salon.paymentSettings.mipsOutletId || "");
      setMipsApiKey(salon.paymentSettings.mipsApiKey || "");
    }
  }, [salon]);

  if (salon === undefined) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSave = async () => {
    if (mipsEnabled && (!mipsOutletId || !mipsApiKey)) {
      Alert.alert("Error", "Please enter MIPS credentials to enable online payments");
      return;
    }

    setLoading(true);
    try {
      await updatePaymentSettings({
        mipsEnabled,
        cashEnabled,
        mipsOutletId,
        mipsApiKey,
      });
      Alert.alert("Success", "Payment settings updated");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Payment Settings" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          {/* Payment Methods */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            PAYMENT METHODS
          </Text>
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center">
                  <CreditCard size={20} color="#8B5CF6" />
                </View>
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">
                    MIPS Online Payment
                  </Text>
                  <Text className="text-sm text-gray-500">
                    Accept card payments via MIPS
                  </Text>
                </View>
              </View>
              <Switch
                value={mipsEnabled}
                onValueChange={setMipsEnabled}
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={mipsEnabled ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>

            <View className="h-px bg-gray-100 my-2" />

            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center">
                  <Banknote size={20} color="#10B981" />
                </View>
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">Cash Payment</Text>
                  <Text className="text-sm text-gray-500">
                    Accept cash at salon
                  </Text>
                </View>
              </View>
              <Switch
                value={cashEnabled}
                onValueChange={setCashEnabled}
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={cashEnabled ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>
          </Card>

          {/* MIPS Configuration */}
          {mipsEnabled && (
            <>
              <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
                MIPS CONFIGURATION
              </Text>
              <Card variant="outlined" padding="lg" className="mb-4">
                <View className="flex-row items-center mb-4">
                  <Shield size={20} color="#8B5CF6" />
                  <Text className="ml-2 text-sm text-gray-500">
                    Your credentials are securely stored
                  </Text>
                </View>

                <Input
                  label="MIPS Outlet ID"
                  value={mipsOutletId}
                  onChangeText={setMipsOutletId}
                  placeholder="Enter your MIPS Outlet ID"
                />

                <View className="mt-4">
                  <Input
                    label="MIPS API Key"
                    value={mipsApiKey}
                    onChangeText={setMipsApiKey}
                    placeholder="Enter your MIPS API Key"
                    secureTextEntry
                  />
                </View>

                <Text className="text-xs text-gray-400 mt-4">
                  You can find these credentials in your MIPS merchant portal.
                  Contact MIPS support if you need assistance.
                </Text>
              </Card>
            </>
          )}

          {/* Currency Info */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            CURRENCY
          </Text>
          <Card variant="outlined" padding="md">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center">
                <DollarSign size={20} color="#6B7280" />
              </View>
              <View className="ml-3">
                <Text className="font-medium text-gray-900">
                  Mauritian Rupee (MUR)
                </Text>
                <Text className="text-sm text-gray-500">
                  Default currency for all transactions
                </Text>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>

      <View className="p-4 border-t border-gray-100">
        <Button onPress={handleSave} loading={loading}>
          Save Settings
        </Button>
      </View>
    </SafeAreaView>
  );
}
