import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { SERVICE_CATEGORIES } from "../../../constants/Config";

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const service = useQuery(api.services.queries.getById, {
    serviceId: id as Id<"services">,
  });
  const updateService = useMutation(api.services.mutations.update);
  const deleteService = useMutation(api.services.mutations.remove);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [duration, setDuration] = useState("");
  const [pointsEarned, setPointsEarned] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (service) {
      setName(service.name);
      setDescription(service.description || "");
      setBasePrice(service.basePrice.toString());
      setDuration(service.duration.toString());
      setPointsEarned(service.pointsEarned.toString());
      setCategory(service.category);
    }
  }, [service]);

  if (!service) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSave = async () => {
    if (!name || !basePrice || !duration) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      await updateService({
        serviceId: id as Id<"services">,
        name,
        description,
        basePrice: parseInt(basePrice),
        duration: parseInt(duration),
        pointsEarned: parseInt(pointsEarned) || 0,
        category: category as any,
      });
      Alert.alert("Success", "Service updated successfully");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update service");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Service",
      "Are you sure you want to delete this service? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteService({ serviceId: id as Id<"services"> });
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
        title="Edit Service"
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
          <Card variant="outlined" padding="lg" className="mb-4">
            <Input
              label="Service Name *"
              value={name}
              onChangeText={setName}
              placeholder="e.g., Classic Haircut"
            />

            <View className="mt-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the service..."
                multiline
                numberOfLines={3}
                className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
                textAlignVertical="top"
              />
            </View>

            <View className="flex-row gap-4 mt-4">
              <View className="flex-1">
                <Input
                  label="Price (MUR) *"
                  value={basePrice}
                  onChangeText={setBasePrice}
                  placeholder="500"
                  keyboardType="numeric"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Duration (min) *"
                  value={duration}
                  onChangeText={setDuration}
                  placeholder="30"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View className="mt-4">
              <Input
                label="Points Earned"
                value={pointsEarned}
                onChangeText={setPointsEarned}
                placeholder="50"
                keyboardType="numeric"
              />
              <Text className="text-xs text-gray-500 mt-1">
                Points customers earn for this service
              </Text>
            </View>
          </Card>

          {/* Category Selection */}
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Category
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {SERVICE_CATEGORIES.map((cat) => (
              <Button
                key={cat.value}
                variant={category === cat.value ? "primary" : "outline"}
                size="sm"
                onPress={() => setCategory(cat.value)}
              >
                {cat.label}
              </Button>
            ))}
          </View>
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
