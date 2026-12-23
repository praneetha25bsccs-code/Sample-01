import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ConfirmProvider } from './src/context/ConfirmContext';
import { TasksProvider } from './src/context/TasksContext';
import { MovingPlanProvider } from './src/context/MovingPlanContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ConfirmProvider>
        <AuthProvider>
          <TasksProvider>
            <MovingPlanProvider>
              <StatusBar style="dark" />
              <RootNavigator />
            </MovingPlanProvider>
          </TasksProvider>
        </AuthProvider>
      </ConfirmProvider>
    </SafeAreaProvider>
  );
}
