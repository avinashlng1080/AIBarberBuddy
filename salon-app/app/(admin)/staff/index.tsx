import React from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, Star, ChevronRight } from "lucide-react-native";
import { useAdminStaff } from "../../../hooks/useAdmin";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";

export default function StaffListScreen() {
  const router = useRouter();
  const { stylists, isLoading } = useAdminStaff();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header
        showBack
        title="Staff Management"
        rightContent={
          <TouchableOpacity
            onPress={() => router.push("/(admin)/staff/new")}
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
          data={stylists}
          keyExtractor={(item: any) => item._id}
          contentContainerClassName="px-4 py-4 gap-3"
          renderItem={({ item }: any) => (
            <Card
              variant="outlined"
              padding="md"
              onPress={() => router.push(`/(admin)/staff/${item._id}`)}
            >
              <View className="flex-row items-center">
                <Avatar
                  src={item.user?.avatarUrl}
                  firstName={item.user?.firstName || ""}
                  lastName={item.user?.lastName || ""}
                  size="lg"
                />
                <View className="ml-4 flex-1">
                  <View className="flex-row items-center">
                    <Text className="font-semibold text-gray-900">
                      {item.user?.firstName} {item.user?.lastName}
                    </Text>
                    {!item.isActive && (
                      <Badge variant="error" size="sm" className="ml-2">
                        Inactive
                      </Badge>
                    )}
                  </View>
                  <View className="flex-row items-center mt-1">
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <Text className="ml-1 text-gray-600">
                      {item.rating.toFixed(1)} ({item.reviewCount} reviews)
                    </Text>
                  </View>
                  {item.specialties.length > 0 && (
                    <Text className="text-sm text-gray-500 mt-1" numberOfLines={1}>
                      {item.specialties.join(" • ")}
                    </Text>
                  )}
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <EmptyState
              title="No staff members"
              description="Add your first stylist to get started"
              actionLabel="Add Stylist"
              onAction={() => router.push("/(admin)/staff/new")}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
