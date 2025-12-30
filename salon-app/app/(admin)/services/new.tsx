import React, { useState } from "react";
import { View, Text, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { SERVICE_CATEGORIES } from "../../../constants/Config";

export default function NewServiceScreen() {
  const router = useRouter();
  const createService = useMutation(api.services.mutations.create);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [duration, setDuration] = useState("");
  const [pointsEarned, setPointsEarned] = useState("");
  const [category, setCategory] = useState("haircut");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name || !basePrice || !duration) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      await createService({
        name,
        description,
        basePrice: parseInt(basePrice),
        duration: parseInt(duration),
        pointsEarned: parseInt(pointsEarned) || 0,
        category: category as any,
      });
      Alert.alert("Success", "Service created successfully");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to create service");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Add Service" />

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
        <Button onPress={handleCreate} loading={loading}>
          Create Service
        </Button>
      </View>
    </SafeAreaView>
  );
}
