import React from "react";
import { View, Text, ScrollView, Image, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Star, Clock, MapPin, Calendar } from "lucide-react-native";
import { useStylistById } from "../../../hooks/useBooking";
import { Header } from "../../../components/common/Header";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { ServiceCardCompact } from "../../../components/booking/ServiceCard";
import { formatMUR, formatDuration } from "../../../lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

export default function StylistProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const stylist = useStylistById(id as Id<"stylists">);

  if (!stylist) {
    return <LoadingSpinner fullScreen />;
  }

  const handleBookService = (serviceId: string) => {
    router.push({
      pathname: "/(client)/booking/select-datetime",
      params: { serviceId, stylistId: id },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header showBack />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="items-center py-6 px-4">
          <Avatar
            src={stylist.user?.avatarUrl}
            firstName={stylist.user?.firstName || ""}
            lastName={stylist.user?.lastName || ""}
            size="xl"
          />
          <Text className="text-2xl font-bold text-gray-900 mt-4">
            {stylist.user?.firstName} {stylist.user?.lastName}
          </Text>

          <View className="flex-row items-center mt-2">
            <Star size={18} color="#F59E0B" fill="#F59E0B" />
            <Text className="ml-1 font-semibold text-gray-900">
              {stylist.rating.toFixed(1)}
            </Text>
            <Text className="ml-1 text-gray-500">
              ({stylist.reviewCount} reviews)
            </Text>
          </View>

          {/* Specialties */}
          <View className="flex-row flex-wrap justify-center gap-2 mt-4">
            {stylist.specialties.map((specialty, index) => (
              <Badge key={index} variant="default">
                {specialty}
              </Badge>
            ))}
          </View>
        </View>

        {/* Bio */}
        {stylist.bio && (
          <View className="px-4 mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">About</Text>
            <Text className="text-gray-600">{stylist.bio}</Text>
          </View>
        )}

        {/* Portfolio */}
        {stylist.portfolioImages && stylist.portfolioImages.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-bold text-gray-900 px-4 mb-3">
              Portfolio
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-4 gap-2"
            >
              {stylist.portfolioImages.map((image, index) => (
                <Image
                  key={index}
                  source={{ uri: image }}
                  className="w-32 h-32 rounded-xl bg-gray-200"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Services */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Services
          </Text>
          <View className="gap-3">
            {stylist.services?.map((service: any) => (
              <TouchableOpacity
                key={service._id}
                onPress={() => handleBookService(service._id)}
                className="flex-row items-center justify-between p-4 rounded-xl border border-gray-200"
              >
                <View className="flex-1">
                  <Text className="font-medium text-gray-900">{service.name}</Text>
                  <Text className="text-sm text-gray-500">
                    {formatDuration(service.duration)}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="font-bold text-primary-600">
                    {formatMUR(service.price)}
                  </Text>
                  <Text className="text-xs text-green-600">
                    +{service.pointsEarned} pts
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reviews */}
        {stylist.reviews && stylist.reviews.length > 0 && (
          <View className="px-4 pb-8">
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Reviews
            </Text>
            {stylist.reviews.map((review: any) => (
              <Card key={review._id} variant="outlined" padding="md" className="mb-3">
                <View className="flex-row items-center mb-2">
                  <Avatar
                    src={review.user?.avatarUrl}
                    firstName={review.user?.firstName || ""}
                    lastName={review.user?.lastName || ""}
                    size="sm"
                  />
                  <View className="ml-2 flex-1">
                    <Text className="font-medium text-gray-900">
                      {review.user?.firstName} {review.user?.lastName}
                    </Text>
                    <View className="flex-row items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          color={i < review.rating ? "#F59E0B" : "#E5E7EB"}
                          fill={i < review.rating ? "#F59E0B" : "transparent"}
                        />
                      ))}
                    </View>
                  </View>
                </View>
                {review.comment && (
                  <Text className="text-gray-600">{review.comment}</Text>
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Book Button */}
      <View className="p-4 border-t border-gray-100">
        <Button
          onPress={() => router.push(`/(client)/(tabs)/explore?stylist=${id}`)}
          size="lg"
        >
          Book Appointment
        </Button>
      </View>
    </SafeAreaView>
  );
}
