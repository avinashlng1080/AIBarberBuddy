import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  FileText,
  ExternalLink,
  ChevronRight,
} from "lucide-react-native";
import { Header } from "../../components/common/Header";
import { Card } from "../../components/ui/Card";

interface SupportItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}

function SupportItem({ icon, title, subtitle, onPress }: SupportItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center py-4 px-4"
      activeOpacity={0.7}
    >
      <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center">
        {icon}
      </View>
      <View className="flex-1 ml-3">
        <Text className="font-medium text-gray-900">{title}</Text>
        <Text className="text-sm text-gray-500">{subtitle}</Text>
      </View>
      <ChevronRight size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

export default function SupportScreen() {
  const handleEmail = () => {
    Linking.openURL("mailto:support@salonapp.mu");
  };

  const handlePhone = () => {
    Linking.openURL("tel:+2301234567");
  };

  const handleChat = () => {
    // In a real app, this would open a chat interface
    Linking.openURL("https://salonapp.mu/chat");
  };

  const handleFAQ = () => {
    Linking.openURL("https://salonapp.mu/faq");
  };

  const handleDocs = () => {
    Linking.openURL("https://docs.salonapp.mu");
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header showBack title="Help & Support" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Quick Help */}
          <View className="bg-primary-600 rounded-2xl p-6 mb-6">
            <View className="flex-row items-center">
              <HelpCircle size={32} color="white" />
              <View className="ml-4">
                <Text className="text-xl font-bold text-white">
                  Need Help?
                </Text>
                <Text className="text-primary-100">
                  We're here to assist you 24/7
                </Text>
              </View>
            </View>
          </View>

          {/* Contact Options */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            CONTACT US
          </Text>
          <Card variant="outlined" padding="none" className="mb-6">
            <SupportItem
              icon={<MessageCircle size={20} color="#8B5CF6" />}
              title="Live Chat"
              subtitle="Chat with our support team"
              onPress={handleChat}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <SupportItem
              icon={<Mail size={20} color="#8B5CF6" />}
              title="Email Support"
              subtitle="support@salonapp.mu"
              onPress={handleEmail}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <SupportItem
              icon={<Phone size={20} color="#8B5CF6" />}
              title="Phone Support"
              subtitle="+230 123 4567"
              onPress={handlePhone}
            />
          </Card>

          {/* Resources */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            RESOURCES
          </Text>
          <Card variant="outlined" padding="none" className="mb-6">
            <SupportItem
              icon={<HelpCircle size={20} color="#8B5CF6" />}
              title="FAQ"
              subtitle="Frequently asked questions"
              onPress={handleFAQ}
            />
            <View className="h-px bg-gray-100 mx-4" />
            <SupportItem
              icon={<FileText size={20} color="#8B5CF6" />}
              title="Documentation"
              subtitle="User guides and tutorials"
              onPress={handleDocs}
            />
          </Card>

          {/* App Info */}
          <Text className="text-sm font-medium text-gray-500 mb-2 px-1">
            APP INFO
          </Text>
          <Card variant="outlined" padding="md">
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Version</Text>
              <Text className="font-medium text-gray-900">1.0.0</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-gray-100">
              <Text className="text-gray-600">Build</Text>
              <Text className="font-medium text-gray-900">2024.1</Text>
            </View>
            <TouchableOpacity
              className="flex-row justify-between py-2 border-b border-gray-100"
              onPress={() => Linking.openURL("https://salonapp.mu/terms")}
            >
              <Text className="text-gray-600">Terms of Service</Text>
              <ExternalLink size={16} color="#9CA3AF" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between py-2"
              onPress={() => Linking.openURL("https://salonapp.mu/privacy")}
            >
              <Text className="text-gray-600">Privacy Policy</Text>
              <ExternalLink size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </Card>

          <Text className="text-center text-sm text-gray-400 mt-6 mb-4">
            Made with ❤️ in Mauritius
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
