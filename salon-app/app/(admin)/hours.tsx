import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Clock } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Header } from "../../components/common/Header";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

interface DayHours {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

type WeekHours = Record<string, DayHours>;

const defaultHours: DayHours = {
  isOpen: true,
  openTime: "09:00",
  closeTime: "18:00",
};

export default function BusinessHoursScreen() {
  const router = useRouter();

  const salon = useQuery(api.salon.queries.get);
  const updateHours = useMutation(api.salon.mutations.updateHours);

  const [hours, setHours] = useState<WeekHours>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (salon?.businessHours) {
      setHours(salon.businessHours);
    } else {
      // Set defaults
      const defaults: WeekHours = {};
      DAYS.forEach((day) => {
        defaults[day.key] = {
          ...defaultHours,
          isOpen: day.key !== "sunday",
        };
      });
      setHours(defaults);
    }
  }, [salon]);

  if (salon === undefined) {
    return <LoadingSpinner fullScreen />;
  }

  const updateDay = (day: string, updates: Partial<DayHours>) => {
    setHours((prev) => ({
      ...prev,
      [day]: {
        ...(prev[day] || defaultHours),
        ...updates,
      },
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateHours({ businessHours: hours });
      Alert.alert("Success", "Business hours updated successfully");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update hours");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Business Hours" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          <View className="flex-row items-center mb-4">
            <Clock size={20} color="#8B5CF6" />
            <Text className="ml-2 text-gray-600">
              Set your salon's operating hours for each day of the week.
            </Text>
          </View>

          {DAYS.map((day) => {
            const dayHours = hours[day.key] || defaultHours;
            return (
              <Card
                key={day.key}
                variant="outlined"
                padding="md"
                className="mb-3"
              >
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="font-semibold text-gray-900">
                    {day.label}
                  </Text>
                  <View className="flex-row items-center">
                    <Text className="mr-2 text-sm text-gray-500">
                      {dayHours.isOpen ? "Open" : "Closed"}
                    </Text>
                    <Switch
                      value={dayHours.isOpen}
                      onValueChange={(value) =>
                        updateDay(day.key, { isOpen: value })
                      }
                      trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                      thumbColor={dayHours.isOpen ? "#8B5CF6" : "#9CA3AF"}
                    />
                  </View>
                </View>

                {dayHours.isOpen && (
                  <View className="flex-row gap-4">
                    <View className="flex-1">
                      <Input
                        label="Open"
                        value={dayHours.openTime}
                        onChangeText={(value) =>
                          updateDay(day.key, { openTime: value })
                        }
                        placeholder="09:00"
                      />
                    </View>
                    <View className="flex-1">
                      <Input
                        label="Close"
                        value={dayHours.closeTime}
                        onChangeText={(value) =>
                          updateDay(day.key, { closeTime: value })
                        }
                        placeholder="18:00"
                      />
                    </View>
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      </ScrollView>

      <View className="p-4 border-t border-gray-100">
        <Button onPress={handleSave} loading={loading}>
          Save Hours
        </Button>
      </View>
    </SafeAreaView>
  );
}
