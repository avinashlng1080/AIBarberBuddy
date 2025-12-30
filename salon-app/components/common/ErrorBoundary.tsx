import React, { Component, ErrorInfo, ReactNode } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { AlertTriangle, RefreshCw } from "lucide-react-native";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View className="flex-1 items-center justify-center p-6 bg-white">
          <View className="w-16 h-16 rounded-full bg-red-100 items-center justify-center mb-4">
            <AlertTriangle size={32} color="#EF4444" />
          </View>
          <Text className="text-xl font-bold text-gray-900 text-center">
            Something went wrong
          </Text>
          <Text className="text-gray-500 text-center mt-2 mb-6">
            We're sorry, but something unexpected happened. Please try again.
          </Text>
          <TouchableOpacity
            onPress={this.handleReset}
            className="flex-row items-center bg-primary-600 px-6 py-3 rounded-xl"
          >
            <RefreshCw size={18} color="white" />
            <Text className="ml-2 text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
          {__DEV__ && this.state.error && (
            <View className="mt-6 p-4 bg-gray-100 rounded-xl w-full">
              <Text className="text-xs text-gray-600 font-mono">
                {this.state.error.message}
              </Text>
            </View>
          )}
        </View>
      );
    }

    return this.props.children;
  }
}
