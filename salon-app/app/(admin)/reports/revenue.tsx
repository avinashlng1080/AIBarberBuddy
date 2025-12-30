import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  subMonths,
  format,
} from "date-fns";
import { TrendingUp, Calendar, DollarSign, CreditCard } from "lucide-react-native";
import { useAdminReports } from "../../../hooks/useAdmin";
import { Header } from "../../../components/common/Header";
import { Card } from "../../../components/ui/Card";
import { StatsCard } from "../../../components/admin/StatsCard";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { formatMUR } from "../../../lib/utils";

type DateRange = "week" | "month" | "last_month";

export default function RevenueReportsScreen() {
  const [dateRange, setDateRange] = useState<DateRange>("month");

  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case "week":
        return {
          start: startOfWeek(now).getTime(),
          end: endOfWeek(now).getTime(),
        };
      case "month":
        return {
          start: startOfMonth(now).getTime(),
          end: endOfMonth(now).getTime(),
        };
      case "last_month":
        const lastMonth = subMonths(now, 1);
        return {
          start: startOfMonth(lastMonth).getTime(),
          end: endOfMonth(lastMonth).getTime(),
        };
    }
  };

  const { start, end } = getDateRange();
  const { revenueStats, appointmentStats, isLoading } = useAdminReports(start, end);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Revenue Reports" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Date Range Selector */}
        <View className="flex-row px-4 py-3 gap-2">
          <TouchableOpacity
            onPress={() => setDateRange("week")}
            className={`flex-1 py-2 rounded-xl ${
              dateRange === "week" ? "bg-primary-600" : "bg-white border border-gray-200"
            }`}
          >
            <Text
              className={`text-center font-medium ${
                dateRange === "week" ? "text-white" : "text-gray-700"
              }`}
            >
              This Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateRange("month")}
            className={`flex-1 py-2 rounded-xl ${
              dateRange === "month" ? "bg-primary-600" : "bg-white border border-gray-200"
            }`}
          >
            <Text
              className={`text-center font-medium ${
                dateRange === "month" ? "text-white" : "text-gray-700"
              }`}
            >
              This Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateRange("last_month")}
            className={`flex-1 py-2 rounded-xl ${
              dateRange === "last_month"
                ? "bg-primary-600"
                : "bg-white border border-gray-200"
            }`}
          >
            <Text
              className={`text-center font-medium ${
                dateRange === "last_month" ? "text-white" : "text-gray-700"
              }`}
            >
              Last Month
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main Stats */}
        <View className="px-4 mt-4">
          <StatsCard
            title="Total Revenue"
            value={formatMUR(revenueStats?.totalRevenue || 0)}
            icon={<DollarSign size={24} color="white" />}
            variant="primary"
          />
        </View>

        {/* Secondary Stats */}
        <View className="px-4 mt-4">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <StatsCard
                title="Transactions"
                value={revenueStats?.transactionCount || 0}
                icon={<CreditCard size={20} color="#8B5CF6" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Avg. Transaction"
                value={formatMUR(revenueStats?.averageTransaction || 0)}
                icon={<TrendingUp size={20} color="#10B981" />}
              />
            </View>
          </View>
        </View>

        {/* Appointment Stats */}
        <View className="px-4 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Appointment Stats
          </Text>
          <Card variant="outlined" padding="md">
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Total Appointments</Text>
              <Text className="font-semibold text-gray-900">
                {appointmentStats?.total || 0}
              </Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Completed</Text>
              <Text className="font-semibold text-green-600">
                {appointmentStats?.completed || 0}
              </Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Pending</Text>
              <Text className="font-semibold text-amber-600">
                {appointmentStats?.pending || 0}
              </Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">Cancelled</Text>
              <Text className="font-semibold text-red-600">
                {appointmentStats?.cancelled || 0}
              </Text>
            </View>
          </Card>
        </View>

        {/* Daily Breakdown */}
        {revenueStats?.dailyRevenue && (
          <View className="px-4 mt-6 pb-8">
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Daily Breakdown
            </Text>
            <Card variant="outlined" padding="md">
              {Object.entries(revenueStats.dailyRevenue)
                .sort(([a], [b]) => b.localeCompare(a))
                .slice(0, 7)
                .map(([date, amount]) => (
                  <View
                    key={date}
                    className="flex-row justify-between py-2 border-b border-gray-100 last:border-b-0"
                  >
                    <Text className="text-gray-600">
                      {format(new Date(date), "EEE, MMM d")}
                    </Text>
                    <Text className="font-semibold text-gray-900">
                      {formatMUR(amount as number)}
                    </Text>
                  </View>
                ))}
            </Card>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
