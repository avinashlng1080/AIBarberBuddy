import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, TextInput, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Star, Trash2 } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";

export default function StaffDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const stylist = useQuery(api.stylists.queries.getById, {
    stylistId: id as Id<"stylists">,
  });
  const updateStylist = useMutation(api.stylists.mutations.update);
  const deleteStylist = useMutation(api.stylists.mutations.remove);

  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (stylist) {
      setBio(stylist.bio || "");
      setSpecialties(stylist.specialties.join(", "));
      setIsActive(stylist.isActive);
    }
  }, [stylist]);

  if (!stylist) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateStylist({
        stylistId: id as Id<"stylists">,
        bio,
        specialties: specialties.split(",").map((s) => s.trim()).filter(Boolean),
        isActive,
      });
      Alert.alert("Success", "Staff member updated successfully");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update staff member");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Staff Member",
      "Are you sure you want to remove this staff member? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteStylist({ stylistId: id as Id<"stylists"> });
              router.back();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to delete");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header
        showBack
        title="Edit Staff"
        rightContent={
          <Button
            variant="ghost"
            size="sm"
            onPress={handleDelete}
            leftIcon={<Trash2 size={18} color="#EF4444" />}
          >
            {""}
          </Button>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          {/* Profile Header */}
          <Card variant="outlined" padding="lg" className="mb-4">
            <View className="items-center">
              <Avatar
                src={stylist.user?.avatarUrl}
                firstName={stylist.user?.firstName || ""}
                lastName={stylist.user?.lastName || ""}
                size="xl"
              />
              <Text className="mt-4 text-xl font-bold text-gray-900">
                {stylist.user?.firstName} {stylist.user?.lastName}
              </Text>
              <Text className="text-gray-500">{stylist.user?.email}</Text>
              <View className="flex-row items-center mt-2">
                <Star size={16} color="#F59E0B" fill="#F59E0B" />
                <Text className="ml-1 text-gray-600">
                  {stylist.rating.toFixed(1)} ({stylist.reviewCount} reviews)
                </Text>
              </View>
            </View>
          </Card>

          {/* Bio */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Enter stylist bio..."
              multiline
              numberOfLines={4}
              className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
              textAlignVertical="top"
            />
          </View>

          {/* Specialties */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Specialties (comma-separated)
            </Text>
            <TextInput
              value={specialties}
              onChangeText={setSpecialties}
              placeholder="e.g., Fades, Braids, Color"
              className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
            />
          </View>

          {/* Active Status */}
          <Card variant="outlined" padding="md" className="mb-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-medium text-gray-900">Active Status</Text>
                <Text className="text-sm text-gray-500">
                  Inactive stylists won't appear in booking
                </Text>
              </View>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ false: "#E5E7EB", true: "#C4B5FD" }}
                thumbColor={isActive ? "#8B5CF6" : "#9CA3AF"}
              />
            </View>
          </Card>

          {/* Stats */}
          <Card variant="outlined" padding="md">
            <Text className="font-semibold text-gray-900 mb-3">Statistics</Text>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Total Appointments</Text>
              <Text className="font-medium text-gray-900">
                {stylist.totalAppointments || 0}
              </Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Completed</Text>
              <Text className="font-medium text-green-600">
                {stylist.completedAppointments || 0}
              </Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">Rating</Text>
              <Text className="font-medium text-amber-600">
                {stylist.rating.toFixed(1)}/5.0
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      <View className="p-4 border-t border-gray-100">
        <Button onPress={handleSave} loading={loading}>
          Save Changes
        </Button>
      </View>
    </SafeAreaView>
  );
}
