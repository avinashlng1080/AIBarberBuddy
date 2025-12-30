import React from "react";
import { View, Text, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Clock, Coins, Zap } from "lucide-react-native";
import { useServiceById, useStylistsForService } from "../../../hooks/useBooking";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { StylistCardCompact } from "../../../components/booking/StylistCard";
import { formatMUR, formatDuration, formatCategoryName } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();

  const service = useServiceById(serviceId as Id<"services">);
  const stylists = useStylistsForService(serviceId as Id<"services">);

  if (!service) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSelectStylist = (stylistId: string) => {
    router.push({
      pathname: "/(client)/booking/select-datetime",
      params: { serviceId, stylistId },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack title="Book Service" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Service Image */}
        {service.imageUrl && (
          <Image
            source={{ uri: service.imageUrl }}
            className="w-full h-48 bg-gray-200"
          />
        )}

        {/* Service Info */}
        <View className="p-4">
          <Badge variant="default" className="self-start mb-2">
            {formatCategoryName(service.category)}
          </Badge>

          <Text className="text-2xl font-bold text-gray-900">{service.name}</Text>

          <View className="flex-row items-center gap-4 mt-3">
            <View className="flex-row items-center">
              <Clock size={18} color="#6B7280" />
              <Text className="ml-1 text-gray-600">
                {formatDuration(service.duration)}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Coins size={18} color="#D97706" />
              <Text className="ml-1 text-amber-600">
                +{service.pointsEarned} pts
              </Text>
            </View>
          </View>

          <Text className="text-2xl font-bold text-primary-600 mt-4">
            {formatMUR(service.basePrice)}
          </Text>

          {service.description && (
            <Text className="text-gray-600 mt-4">{service.description}</Text>
          )}

          {service.isOffPeakEligible && (
            <Card
              variant="outlined"
              padding="sm"
              className="mt-4 bg-amber-50 border-amber-200"
            >
              <View className="flex-row items-center">
                <Zap size={18} color="#D97706" />
                <Text className="ml-2 text-amber-700">
                  Earn +40 bonus points when booking off-peak hours!
                </Text>
              </View>
            </Card>
          )}
        </View>

        {/* Select Stylist */}
        <View className="p-4 border-t border-gray-100">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Select a Stylist
          </Text>

          {stylists === undefined ? (
            <LoadingSpinner />
          ) : stylists && stylists.length > 0 ? (
            <View className="gap-3">
              {stylists.map((stylist: any) => (
                <StylistCardCompact
                  key={stylist._id}
                  stylist={stylist}
                  onPress={() => handleSelectStylist(stylist._id)}
                  customPrice={stylist.customPrice}
                />
              ))}
            </View>
          ) : (
            <Text className="text-gray-500 text-center py-4">
              No stylists available for this service
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
