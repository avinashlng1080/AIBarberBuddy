import React from "react";
import { View, Text, FlatList, TouchableOpacity, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Clock, ChevronRight } from "lucide-react-native";
import { useAdminServices } from "../../../hooks/useAdmin";
import { Header } from "../../../components/common/Header";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { formatMUR, formatDuration, formatCategoryName } from "../../../lib/utils";

export default function ServicesListScreen() {
  const router = useRouter();
  const { services, isLoading, toggleActive } = useAdminServices();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header
        showBack
        title="Services"
        rightContent={
          <TouchableOpacity
            onPress={() => router.push("/(admin)/services/new")}
            className="p-2 rounded-full bg-primary-600"
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => item._id}
          contentContainerClassName="px-4 py-4 gap-3"
          renderItem={({ item }) => (
            <Card
              variant="outlined"
              padding="md"
              onPress={() => router.push(`/(admin)/services/${item._id}`)}
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <Badge variant="default" size="sm" className="self-start mb-2">
                    {formatCategoryName(item.category)}
                  </Badge>
                  <Text className="font-semibold text-gray-900">{item.name}</Text>
                  <View className="flex-row items-center mt-2 gap-4">
                    <View className="flex-row items-center">
                      <Clock size={14} color="#6B7280" />
                      <Text className="ml-1 text-sm text-gray-500">
                        {formatDuration(item.duration)}
                      </Text>
                    </View>
                    <Text className="font-bold text-primary-600">
                      {formatMUR(item.basePrice)}
                    </Text>
                  </View>
                  <Text className="text-sm text-amber-600 mt-1">
                    +{item.pointsEarned} points
                  </Text>
                </View>
                <View className="items-end">
                  <Switch
                    value={item.isActive}
                    onValueChange={() => toggleActive(item._id as any)}
                    trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                    thumbColor={item.isActive ? "#8B5CF6" : "#9CA3AF"}
                  />
                  <Text className="text-xs text-gray-500 mt-1">
                    {item.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <EmptyState
              title="No services"
              description="Add your first service to get started"
              actionLabel="Add Service"
              onAction={() => router.push("/(admin)/services/new")}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
