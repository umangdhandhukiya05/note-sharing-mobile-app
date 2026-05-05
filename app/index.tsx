import { StatusBar, StyleSheet, Text, View } from "react-native";
import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import "../global.css";

const index = () => {
  const router = useRouter();

  useEffect(() => {
    setTimeout(() => {
      router.replace("/(auth)");
    }, 2000);
  });

  return (
    <View className="flex-1 justify-center items-center bg-black ">
      <StatusBar className="text-white" />
      <Text className="text-3xl font-extrabold text-white">
        SHARED NOTES ./
      </Text>
      <Text className="text-white text-md">Note down something</Text>
    </View>
  );
};

export default index;

const styles = StyleSheet.create({});
