import React from "react";
import { View, Text, ScrollView, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Calendar, DollarSign, Users, TrendingUp, Clock } from "lucide-react-native";
import { useAdminDashboard } from "../../../hooks/useAdmin";
import { useAuth } from "../../../hooks/useAuth";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { ScreenHeader } from "../../../components/common/Header";
import { StatsCard } from "../../../components/admin/StatsCard";
import { AppointmentRow } from "../../../components/admin/AppointmentRow";
import { AdminQuickActions } from "../../../components/admin/QuickActions";
import { Card } from "../../../components/ui/Card";
import { formatMUR, formatDate } from "../../../lib/utils";

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { convexUser } = useAuth();
  const { todayAppointments, stats, isLoading } = useAdminDashboard();

  if (isLoading || !convexUser) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader
        title={`Hello, ${convexUser.firstName}!`}
        subtitle={formatDate(new Date())}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View className="px-4 mt-4">
          <AdminQuickActions
            onNewAppointment={() => router.push("/(admin)/new-booking")}
            onViewClients={() => router.push("/(admin)/(tabs)/clients")}
            onViewSchedule={() => router.push("/(admin)/staff/schedule")}
            onViewReports={() => router.push("/(admin)/reports/revenue")}
          />
        </View>

        {/* Stats Grid */}
        <View className="px-4 mt-6">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <StatsCard
                title="Today's Appointments"
                value={stats?.today || 0}
                icon={<Calendar size={20} color="#8B5CF6" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Month Revenue"
                value={formatMUR(stats?.totalRevenue || 0)}
                icon={<DollarSign size={20} color="#10B981" />}
              />
            </View>
          </View>
          <View className="flex-row gap-3 mt-3">
            <View className="flex-1">
              <StatsCard
                title="Completed"
                value={stats?.completed || 0}
                icon={<TrendingUp size={20} color="#3B82F6" />}
              />
            </View>
            <View className="flex-1">
              <StatsCard
                title="Pending"
                value={stats?.pending || 0}
                icon={<Clock size={20} color="#F59E0B" />}
              />
            </View>
          </View>
        </View>

        {/* Today's Appointments */}
        <View className="mt-6 px-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-gray-900">
              Today's Schedule
            </Text>
            <Text
              className="text-primary-600 font-medium"
              onPress={() => router.push("/(admin)/(tabs)/appointments")}
            >
              See all
            </Text>
          </View>

          {todayAppointments && todayAppointments.length > 0 ? (
            <View className="gap-3 pb-8">
              {todayAppointments.slice(0, 5).map((appointment: any) => (
                <AppointmentRow
                  key={appointment._id}
                  appointment={appointment}
                  onPress={() =>
                    router.push(`/(admin)/appointment/${appointment._id}`)
                  }
                  showQuickActions
                />
              ))}
            </View>
          ) : (
            <Card variant="outlined" padding="lg" className="items-center">
              <Calendar size={48} color="#9CA3AF" />
              <Text className="text-gray-500 mt-4">No appointments today</Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
