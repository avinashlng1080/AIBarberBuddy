import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Search, Filter, X } from "lucide-react-native";
import { useServices, useStylists } from "../../../hooks/useBooking";
import { Input } from "../../../components/ui/Input";
import { Badge } from "../../../components/ui/Badge";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { ServiceCard } from "../../../components/booking/ServiceCard";
import { StylistCard } from "../../../components/booking/StylistCard";
import { ScreenHeader } from "../../../components/common/Header";
import { formatCategoryName } from "../../../lib/utils";

type ViewMode = "services" | "stylists";

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();

  const [viewMode, setViewMode] = useState<ViewMode>("services");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    params.category || null
  );

  const { services, categories, isLoading: servicesLoading } = useServices();
  const { stylists, isLoading: stylistsLoading } = useStylists();

  const filteredServices = services?.filter((service) => {
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredStylists = stylists?.filter((stylist) => {
    const fullName = `${stylist.user?.firstName} ${stylist.user?.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  const isLoading = viewMode === "services" ? servicesLoading : stylistsLoading;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Explore" subtitle="Find services and stylists" />

      {/* Search */}
      <View className="px-4 mb-4">
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={viewMode === "services" ? "Search services..." : "Search stylists..."}
          leftIcon={<Search size={20} color="#9CA3AF" />}
          rightIcon={
            searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X size={20} color="#9CA3AF" />
              </TouchableOpacity>
            ) : null
          }
        />
      </View>

      {/* View Mode Toggle */}
      <View className="flex-row px-4 mb-4 gap-2">
        <TouchableOpacity
          onPress={() => setViewMode("services")}
          className={`flex-1 py-3 rounded-xl ${
            viewMode === "services" ? "bg-primary-600" : "bg-white border border-gray-200"
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              viewMode === "services" ? "text-white" : "text-gray-700"
            }`}
          >
            Services
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setViewMode("stylists")}
          className={`flex-1 py-3 rounded-xl ${
            viewMode === "stylists" ? "bg-primary-600" : "bg-white border border-gray-200"
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              viewMode === "stylists" ? "text-white" : "text-gray-700"
            }`}
          >
            Stylists
          </Text>
        </TouchableOpacity>
      </View>

      {/* Categories Filter (Services only) */}
      {viewMode === "services" && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-4 gap-2 mb-4"
        >
          <TouchableOpacity
            onPress={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full ${
              !selectedCategory ? "bg-primary-600" : "bg-white border border-gray-200"
            }`}
          >
            <Text
              className={`font-medium ${
                !selectedCategory ? "text-white" : "text-gray-700"
              }`}
            >
              All
            </Text>
          </TouchableOpacity>
          {categories?.map((cat) => (
            <TouchableOpacity
              key={cat.category}
              onPress={() => setSelectedCategory(cat.category)}
              className={`px-4 py-2 rounded-full ${
                selectedCategory === cat.category
                  ? "bg-primary-600"
                  : "bg-white border border-gray-200"
              }`}
            >
              <Text
                className={`font-medium ${
                  selectedCategory === cat.category ? "text-white" : "text-gray-700"
                }`}
              >
                {formatCategoryName(cat.category)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Content */}
      {isLoading ? (
        <LoadingSpinner />
      ) : viewMode === "services" ? (
        <FlatList
          data={filteredServices}
          keyExtractor={(item) => item._id}
          contentContainerClassName="px-4 pb-4 gap-3"
          renderItem={({ item }) => (
            <ServiceCard
              service={item}
              showCategory
              onPress={() => router.push(`/(client)/booking/${item._id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No services found"
              description="Try adjusting your search or filters"
            />
          }
        />
      ) : (
        <FlatList
          data={filteredStylists}
          keyExtractor={(item) => item._id}
          contentContainerClassName="px-4 pb-4 gap-3"
          renderItem={({ item }) => (
            <StylistCard
              stylist={item as any}
              onPress={() => router.push(`/(client)/stylist/${item._id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No stylists found"
              description="Try adjusting your search"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
