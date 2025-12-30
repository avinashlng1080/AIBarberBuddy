import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Search, X, SortAsc } from "lucide-react-native";
import { useAdminClients } from "../../../hooks/useAdmin";
import { Input } from "../../../components/ui/Input";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { EmptyState } from "../../../components/ui/EmptyState";
import { ClientRow } from "../../../components/admin/ClientRow";
import { ScreenHeader } from "../../../components/common/Header";

export default function AdminClientsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const { clients, isLoading } = useAdminClients();

  const filteredClients = clients?.filter((client) => {
    const query = searchQuery.toLowerCase();
    return (
      client.firstName.toLowerCase().includes(query) ||
      client.lastName.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
    );
  });

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Clients" subtitle={`${clients?.length || 0} total`} />

      {/* Search */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search clients..."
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

      {/* Clients List */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item._id}
          contentContainerClassName="px-4 py-4 gap-3"
          renderItem={({ item }) => (
            <ClientRow
              client={item}
              onPress={() => router.push(`/(admin)/client/${item._id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No clients found"
              description={
                searchQuery
                  ? "Try adjusting your search"
                  : "Clients will appear here after their first booking"
              }
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
