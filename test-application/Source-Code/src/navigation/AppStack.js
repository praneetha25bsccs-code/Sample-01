import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import AddTaskScreen from '../screens/AddTaskScreen';
import PackingInventoryScreen from '../screens/PackingInventoryScreen';
import AddressUtilitiesScreen from '../screens/AddressUtilitiesScreen';
import MovingDayScreen from '../screens/MovingDayScreen';
import { colors } from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.primaryDark,
        headerTitleStyle: { fontWeight: '700', color: colors.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={({ route }) => ({
          title: route.params?.task ? 'Edit Task' : 'New Moving Task',
        })}
      />
      <Stack.Screen
        name="PackingInventory"
        component={PackingInventoryScreen}
        options={{ title: 'Packing Inventory' }}
      />
      <Stack.Screen
        name="AddressUtilities"
        component={AddressUtilitiesScreen}
        options={{ title: 'Address & Utilities' }}
      />
      <Stack.Screen
        name="MovingDay"
        component={MovingDayScreen}
        options={{ title: 'Moving Day Checklist' }}
      />
    </Stack.Navigator>
  );
}
