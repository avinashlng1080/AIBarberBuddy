import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, Clock, Calendar, Star, Gift } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Header } from "../../components/common/Header";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

interface NotificationSettings {
  appointmentReminders: boolean;
  reminder24h: boolean;
  reminder2h: boolean;
  newBookingAlert: boolean;
  cancellationAlert: boolean;
  reviewNotifications: boolean;
  loyaltyUpdates: boolean;
  marketingMessages: boolean;
}

export default function NotificationSettingsScreen() {
  const salon = useQuery(api.salon.queries.get);
  const updateSettings = useMutation(api.salon.mutations.updateNotificationSettings);

  const [settings, setSettings] = useState<NotificationSettings>({
    appointmentReminders: true,
    reminder24h: true,
    reminder2h: true,
    newBookingAlert: true,
    cancellationAlert: true,
    reviewNotifications: true,
    loyaltyUpdates: true,
    marketingMessages: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (salon?.notificationSettings) {
      setSettings(salon.notificationSettings);
    }
  }, [salon]);

  if (salon === undefined) {
    return <LoadingSpinner fullScreen />;
  }

  const updateSetting = (key: keyof NotificationSettings, value: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateSettings({ settings });
      Alert.alert("Success", "Notification settings updated");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Notifications" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          {/* Appointment Reminders */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            APPOINTMENT REMINDERS
          </Text>
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Bell size={20} color="#8B5CF6" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">
                    Enable Reminders
                  </Text>
                  <Text className="text-sm text-gray-500">
                    Send reminders to clients
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.appointmentReminders}
                onValueChange={(value) =>
                  updateSetting("appointmentReminders", value)
                }
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.appointmentReminders ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>

            {settings.appointmentReminders && (
              <>
                <View className="h-px bg-gray-100 my-2" />
                <View className="flex-row items-center justify-between py-2">
                  <View className="flex-row items-center">
                    <Clock size={18} color="#6B7280" />
                    <Text className="ml-3 text-gray-700">24 hours before</Text>
                  </View>
                  <Switch
                    value={settings.reminder24h}
                    onValueChange={(value) => updateSetting("reminder24h", value)}
                    trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                    thumbColor={settings.reminder24h ? "#8B5CF6" : "#9CA3AF"}
                  />
                </View>

                <View className="flex-row items-center justify-between py-2">
                  <View className="flex-row items-center">
                    <Clock size={18} color="#6B7280" />
                    <Text className="ml-3 text-gray-700">2 hours before</Text>
                  </View>
                  <Switch
                    value={settings.reminder2h}
                    onValueChange={(value) => updateSetting("reminder2h", value)}
                    trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                    thumbColor={settings.reminder2h ? "#8B5CF6" : "#9CA3AF"}
                  />
                </View>
              </>
            )}
          </Card>

          {/* Admin Alerts */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            ADMIN ALERTS
          </Text>
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Calendar size={20} color="#10B981" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">New Bookings</Text>
                  <Text className="text-sm text-gray-500">
                    Alert when clients book
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.newBookingAlert}
                onValueChange={(value) => updateSetting("newBookingAlert", value)}
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.newBookingAlert ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>

            <View className="h-px bg-gray-100 my-2" />

            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Calendar size={20} color="#EF4444" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">Cancellations</Text>
                  <Text className="text-sm text-gray-500">
                    Alert on cancellations
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.cancellationAlert}
                onValueChange={(value) =>
                  updateSetting("cancellationAlert", value)
                }
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.cancellationAlert ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>

            <View className="h-px bg-gray-100 my-2" />

            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Star size={20} color="#F59E0B" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">New Reviews</Text>
                  <Text className="text-sm text-gray-500">
                    Alert on new reviews
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.reviewNotifications}
                onValueChange={(value) =>
                  updateSetting("reviewNotifications", value)
                }
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.reviewNotifications ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>
          </Card>

          {/* Client Notifications */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            CLIENT NOTIFICATIONS
          </Text>
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Gift size={20} color="#8B5CF6" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">
                    Loyalty Updates
                  </Text>
                  <Text className="text-sm text-gray-500">
                    Points & tier changes
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.loyaltyUpdates}
                onValueChange={(value) => updateSetting("loyaltyUpdates", value)}
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.loyaltyUpdates ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>

            <View className="h-px bg-gray-100 my-2" />

            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center flex-1">
                <Bell size={20} color="#6B7280" />
                <View className="ml-3">
                  <Text className="font-medium text-gray-900">Marketing</Text>
                  <Text className="text-sm text-gray-500">
                    Promotions & offers
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.marketingMessages}
                onValueChange={(value) =>
                  updateSetting("marketingMessages", value)
                }
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={settings.marketingMessages ? "#8B5CF6" : "#9CA3AF"}
              />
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
