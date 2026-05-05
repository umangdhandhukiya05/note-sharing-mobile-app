import { StatusBar, StyleSheet, Text, View } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import { black } from "react-native-paper/lib/typescript/styles/themes/v2/colors";

export default function _layout() {
  return (
    <Stack>
      <StatusBar className="text-white" />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({});
