import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MapPin, Phone, Mail, Globe } from "lucide-react-native";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Header } from "../../components/common/Header";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

export default function SalonProfileScreen() {
  const router = useRouter();

  const salon = useQuery(api.salon.queries.get);
  const updateSalon = useMutation(api.salon.mutations.update);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (salon) {
      setName(salon.name || "");
      setDescription(salon.description || "");
      setAddress(salon.address || "");
      setPhone(salon.phone || "");
      setEmail(salon.email || "");
      setWebsite(salon.website || "");
    }
  }, [salon]);

  if (salon === undefined) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSave = async () => {
    if (!name) {
      Alert.alert("Error", "Salon name is required");
      return;
    }

    setLoading(true);
    try {
      await updateSalon({
        name,
        description,
        address,
        phone,
        email,
        website,
      });
      Alert.alert("Success", "Salon profile updated successfully");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update salon profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Salon Profile" />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="p-4">
          <Card variant="outlined" padding="lg" className="mb-4">
            <Input
              label="Salon Name *"
              value={name}
              onChangeText={setName}
              placeholder="Enter salon name"
            />

            <View className="mt-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your salon..."
                multiline
                numberOfLines={4}
                className="border border-gray-200 rounded-xl p-4 text-gray-900 bg-white"
                textAlignVertical="top"
              />
            </View>
          </Card>

          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            CONTACT INFORMATION
          </Text>
          <Card variant="outlined" padding="lg" className="mb-4">
            <View className="flex-row items-center mb-4">
              <MapPin size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Input
                  label="Address"
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Enter salon address"
                />
              </View>
            </View>

            <View className="flex-row items-center mb-4">
              <Phone size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Input
                  label="Phone"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+230 XXX XXXX"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View className="flex-row items-center mb-4">
              <Mail size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Input
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="salon@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View className="flex-row items-center">
              <Globe size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Input
                  label="Website"
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="https://www.example.com"
                  keyboardType="url"
                  autoCapitalize="none"
                />
              </View>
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
