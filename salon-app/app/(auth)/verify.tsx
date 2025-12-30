import React, { useState, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSignUp } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Mail, ChevronLeft } from "lucide-react-native";
import { Button } from "../../components/ui/Button";

export default function VerifyScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleCodeChange = (value: string, index: number) => {
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (!isLoaded) return;

    const verificationCode = code.join("");
    if (verificationCode.length !== 6) {
      setError("Please enter the complete code");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: verificationCode,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.replace("/");
      } else {
        console.log("Verification not complete:", result);
        setError("Verification failed. Please try again.");
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      setError(err.errors?.[0]?.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded) return;

    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setError("");
    } catch (err: any) {
      setError("Failed to resend code. Please try again.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 py-8">
        {/* Back Button */}
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center mb-8"
        >
          <ChevronLeft size={24} color="#1F2937" />
          <Text className="text-gray-900 ml-1">Back</Text>
        </TouchableOpacity>

        {/* Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-full bg-primary-100 items-center justify-center mb-4">
            <Mail size={32} color="#8B5CF6" />
          </View>
          <Text className="text-2xl font-bold text-gray-900">Verify Email</Text>
          <Text className="text-gray-500 mt-2 text-center">
            We've sent a verification code to{"\n"}
            <Text className="font-medium text-gray-900">{email}</Text>
          </Text>
        </View>

        {/* Error Message */}
        {error ? (
          <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <Text className="text-red-600 text-center">{error}</Text>
          </View>
        ) : null}

        {/* Code Input */}
        <View className="flex-row justify-center gap-3 mb-8">
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              value={digit}
              onChangeText={(value) => handleCodeChange(value.slice(-1), index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl bg-white focus:border-primary-600"
            />
          ))}
        </View>

        {/* Verify Button */}
        <Button
          onPress={handleVerify}
          loading={loading}
          disabled={code.some((d) => !d)}
          size="lg"
        >
          Verify Email
        </Button>

        {/* Resend */}
        <View className="flex-row justify-center mt-6">
          <Text className="text-gray-500">Didn't receive the code? </Text>
          <TouchableOpacity onPress={handleResendCode}>
            <Text className="text-primary-600 font-semibold">Resend</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
