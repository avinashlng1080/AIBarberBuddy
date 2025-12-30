import React, { useState } from "react";
import { View, Text, ScrollView, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
} from "date-fns";
import { Users, TrendingUp, Clock, Star } from "lucide-react-native";
import { useAdminReports } from "../../../hooks/useAdmin";
import { Header } from "../../../components/common/Header";
import { Card } from "../../../components/ui/Card";
import { StatsCard } from "../../../components/admin/StatsCard";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";

export default function AnalyticsScreen() {
  const now = new Date();
  const start = startOfMonth(subMonths(now, 2)).getTime();
  const end = endOfMonth(now).getTime();

  const { revenueStats, appointmentStats, isLoading } = useAdminReports(start, end);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  // Calculate some derived stats
  const completionRate = appointmentStats
    ? Math.round(
        (appointmentStats.completed / Math.max(appointmentStats.total, 1)) * 100
      )
    : 0;

  const cancellationRate = appointmentStats
    ? Math.round(
        (appointmentStats.cancelled / Math.max(appointmentStats.total, 1)) * 100
      )
    : 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Analytics" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-4 py-4">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Last 3 Months Overview
          </Text>

          {/* Key Metrics */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <StatsCard
                title="Total Clients"
                value={revenueStats?.uniqueClients || 0}
                icon={<Users size={20} color="#8B5CF6" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Completion Rate"
                value={`${completionRate}%`}
                icon={<TrendingUp size={20} color="#10B981" />}
              />
            </View>
          </View>

          <View className="flex-row gap-3 mb-6">
            <View className="flex-1">
              <StatsCard
                title="Avg. Duration"
                value={`${revenueStats?.averageDuration || 45}min`}
                icon={<Clock size={20} color="#F59E0B" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Avg. Rating"
                value={`${revenueStats?.averageRating?.toFixed(1) || "4.5"}`}
                icon={<Star size={20} color="#F59E0B" />}
              />
            </View>
          </View>

          {/* Appointment Breakdown */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Appointment Breakdown
          </Text>
          <Card variant="outlined" padding="md" className="mb-6">
            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-600">Completed</Text>
                <Text className="font-medium text-green-600">
                  {appointmentStats?.completed || 0}
                </Text>
              </View>
              <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <View
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: `${completionRate}%` }}
                />
              </View>
            </View>

            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-600">Pending</Text>
                <Text className="font-medium text-amber-600">
                  {appointmentStats?.pending || 0}
                </Text>
              </View>
              <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <View
                  className="h-full bg-amber-500 rounded-full"
                  style={{
                    width: `${
                      appointmentStats
                        ? Math.round(
                            (appointmentStats.pending /
                              Math.max(appointmentStats.total, 1)) *
                              100
                          )
                        : 0
                    }%`,
                  }}
                />
              </View>
            </View>

            <View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-600">Cancelled</Text>
                <Text className="font-medium text-red-600">
                  {appointmentStats?.cancelled || 0}
                </Text>
              </View>
              <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <View
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: `${cancellationRate}%` }}
                />
              </View>
            </View>
          </Card>

          {/* Popular Services */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Top Services
          </Text>
          <Card variant="outlined" padding="md" className="mb-6">
            {revenueStats?.topServices?.length > 0 ? (
              revenueStats.topServices.map((service: any, index: number) => (
                <View
                  key={service.name}
                  className={`flex-row justify-between py-3 ${
                    index < revenueStats.topServices.length - 1
                      ? "border-b border-gray-100"
                      : ""
                  }`}
                >
                  <View className="flex-row items-center">
                    <Text className="w-6 text-gray-400 font-medium">
                      #{index + 1}
                    </Text>
                    <Text className="text-gray-900">{service.name}</Text>
                  </View>
                  <Text className="font-medium text-gray-600">
                    {service.count} bookings
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-gray-500 text-center py-4">
                No service data available
              </Text>
            )}
          </Card>

          {/* Peak Hours */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Peak Hours
          </Text>
          <Card variant="outlined" padding="md" className="mb-6">
            {revenueStats?.peakHours?.length > 0 ? (
              revenueStats.peakHours.map((hour: any, index: number) => (
                <View
                  key={hour.hour}
                  className={`flex-row justify-between py-3 ${
                    index < revenueStats.peakHours.length - 1
                      ? "border-b border-gray-100"
                      : ""
                  }`}
                >
                  <Text className="text-gray-900">{hour.hour}</Text>
                  <Text className="font-medium text-gray-600">
                    {hour.count} appointments
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-gray-500 text-center py-4">
                No peak hour data available
              </Text>
            )}
          </Card>

          {/* Top Stylists */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Top Performing Stylists
          </Text>
          <Card variant="outlined" padding="md" className="mb-8">
            {revenueStats?.topStylists?.length > 0 ? (
              revenueStats.topStylists.map((stylist: any, index: number) => (
                <View
                  key={stylist.name}
                  className={`flex-row justify-between py-3 ${
                    index < revenueStats.topStylists.length - 1
                      ? "border-b border-gray-100"
                      : ""
                  }`}
                >
                  <View className="flex-row items-center">
                    <Text className="w-6 text-gray-400 font-medium">
                      #{index + 1}
                    </Text>
                    <Text className="text-gray-900">{stylist.name}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <Text className="ml-1 font-medium text-gray-600">
                      {stylist.rating.toFixed(1)}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text className="text-gray-500 text-center py-4">
                No stylist data available
              </Text>
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
