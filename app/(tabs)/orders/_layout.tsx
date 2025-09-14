import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import OrderHistoryScreen from "./history";
import OrderDetailsScreen from "./orderDetail";
const Stack = createNativeStackNavigator();

export default function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="history" component={OrderHistoryScreen} />
      <Stack.Screen name="details" component={OrderDetailsScreen} />
    </Stack.Navigator>
  );
}
