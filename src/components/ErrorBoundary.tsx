import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView className="flex-1 bg-white items-center justify-center p-6">
          <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-6">
            <AlertTriangle color="#dc2626" size={32} />
          </View>
          <Text className="text-2xl font-bold text-slate-900 mb-2 text-center">Something went wrong</Text>
          <Text className="text-gray-600 mb-8 text-center">We're sorry, but an unexpected error occurred. Please restart the app.</Text>
          
          <TouchableOpacity 
            onPress={() => this.setState({ hasError: false, error: null })}
            className="bg-blue-600 px-6 py-3 rounded-xl w-full items-center"
          >
            <Text className="text-white font-bold text-lg">Try Again</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}
