import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Zap } from "lucide-react-native";
import { cn } from "../../lib/utils";
import type { TimeSlot } from "../../types";

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedTime: string | undefined;
  onSelectTime: (time: string) => void;
}

export function TimeSlotPicker({
  slots,
  selectedTime,
  onSelectTime,
}: TimeSlotPickerProps) {
  const availableSlots = slots.filter((slot) => slot.available);
  const offPeakSlots = availableSlots.filter((slot) => slot.isOffPeak);
  const regularSlots = availableSlots.filter((slot) => !slot.isOffPeak);

  if (availableSlots.length === 0) {
    return (
      <View className="items-center py-8">
        <Text className="text-gray-500">No available time slots</Text>
      </View>
    );
  }

  return (
    <View>
      {offPeakSlots.length > 0 && (
        <View className="mb-4">
          <View className="mb-2 flex-row items-center">
            <Zap size={16} color="#F59E0B" />
            <Text className="ml-1 font-medium text-amber-600">
              Off-peak times (+40 bonus points)
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {offPeakSlots.map((slot) => (
                <TimeSlotButton
                  key={slot.time}
                  time={slot.time}
                  isOffPeak
                  selected={selectedTime === slot.time}
                  onPress={() => onSelectTime(slot.time)}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {regularSlots.length > 0 && (
        <View>
          <Text className="mb-2 font-medium text-gray-700">Regular times</Text>
          <View className="flex-row flex-wrap gap-2">
            {regularSlots.map((slot) => (
              <TimeSlotButton
                key={slot.time}
                time={slot.time}
                isOffPeak={false}
                selected={selectedTime === slot.time}
                onPress={() => onSelectTime(slot.time)}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

interface TimeSlotButtonProps {
  time: string;
  isOffPeak: boolean;
  selected: boolean;
  onPress: () => void;
}

function TimeSlotButton({
  time,
  isOffPeak,
  selected,
  onPress,
}: TimeSlotButtonProps) {
  // Convert 24h time to 12h format
  const [hour, minute] = time.split(":").map(Number);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  const displayTime = `${displayHour}:${minute.toString().padStart(2, "0")} ${ampm}`;

  return (
    <TouchableOpacity
      onPress={onPress}
      className={cn(
        "rounded-xl border-2 px-4 py-2",
        selected
          ? "border-primary-600 bg-primary-600"
          : isOffPeak
            ? "border-amber-300 bg-amber-50"
            : "border-gray-200 bg-white"
      )}
      activeOpacity={0.7}
    >
      <Text
        className={cn(
          "font-medium",
          selected
            ? "text-white"
            : isOffPeak
              ? "text-amber-700"
              : "text-gray-900"
        )}
      >
        {displayTime}
      </Text>
    </TouchableOpacity>
  );
}
