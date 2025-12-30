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

export default function NewStaffScreen() {
  const router = useRouter();
  const createStylist = useMutation(api.stylists.mutations.create);

  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter the staff member's email address");
      return;
    }

    setLoading(true);
    try {
      await createStylist({
        email,
        bio,
        specialties: specialties.split(",").map((s) => s.trim()).filter(Boolean),
      });
      Alert.alert("Success", "Staff member added successfully");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to add staff member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Add Staff Member" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          <Card variant="outlined" padding="lg" className="mb-4">
            <Text className="text-gray-600 mb-4">
              Enter the email address of an existing user to add them as a staff
              member. They must have already signed up for an account.
            </Text>

            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="stylist@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </Card>

          {/* Bio */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Bio (Optional)
            </Text>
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

          <Text className="text-sm text-gray-500 text-center">
            The user will be notified and their account will be upgraded to
            stylist role.
          </Text>
        </View>
      </ScrollView>

      <View className="p-4 border-t border-gray-100">
        <Button onPress={handleCreate} loading={loading}>
          Add Staff Member
        </Button>
      </View>
    </SafeAreaView>
  );
}
