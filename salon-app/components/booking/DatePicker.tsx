import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { format, addDays, isSameDay, isToday, isTomorrow } from "date-fns";
import { cn } from "../../lib/utils";
import { Config } from "../../constants/Config";

interface DatePickerProps {
  selectedDate: string | undefined;
  onSelectDate: (date: string) => void;
  daysToShow?: number;
}

export function DatePicker({
  selectedDate,
  onSelectDate,
  daysToShow = Config.maxBookingDaysAhead,
}: DatePickerProps) {
  const dates = Array.from({ length: daysToShow }, (_, i) => addDays(new Date(), i));

  const getDateLabel = (date: Date): string => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "EEE");
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
    >
      {dates.map((date) => {
        const dateString = format(date, "yyyy-MM-dd");
        const isSelected = selectedDate === dateString;

        return (
          <TouchableOpacity
            key={dateString}
            onPress={() => onSelectDate(dateString)}
            className={cn(
              "items-center rounded-2xl px-4 py-3 min-w-[72px]",
              isSelected
                ? "bg-primary-600"
                : "bg-gray-100"
            )}
            activeOpacity={0.7}
          >
            <Text
              className={cn(
                "text-xs font-medium",
                isSelected ? "text-primary-200" : "text-gray-500"
              )}
            >
              {getDateLabel(date)}
            </Text>
            <Text
              className={cn(
                "text-2xl font-bold mt-1",
                isSelected ? "text-white" : "text-gray-900"
              )}
            >
              {format(date, "d")}
            </Text>
            <Text
              className={cn(
                "text-xs",
                isSelected ? "text-primary-200" : "text-gray-500"
              )}
            >
              {format(date, "MMM")}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
