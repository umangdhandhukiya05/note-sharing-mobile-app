import BgDesign from "@/components/BgDesign";
import { supabase } from "@/supabase/client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { Button, TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

export default function login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const keyboardHeight = useSharedValue(0);

  useKeyboardHandler({
    onMove: (e) => {
      "worklet";
      keyboardHeight.value = e.height;
    },
    onEnd: (e) => {
      "worklet";
      keyboardHeight.value = e.height;
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: -keyboardHeight.value }],
    };
  });

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (data.user) {
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();
      AsyncStorage.setItem("LoggedinUser", JSON.stringify(userProfile));
      Toast.show({
        type: "success",
        text1: "Logged in successfully",
      });
      router.replace("/(main)");
    } else {
      Toast.show({
        type: "error",
        text1: error?.message,
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="relative h-full">
        <BgDesign />

       
        <Animated.View 
          style={[animatedStyle]} 
          className="absolute flex flex-col justify-evenly h-2/3 bg-white right-0 left-0 mx-auto -bottom-10 rounded-tr-[64px] rounded-tl-[64px] p-8"
        >
            <Text className="text-4xl font-bold">Welcome Back !</Text>
            <View className="flex gap-4">
              <TextInput
                onChangeText={setEmail}
                mode="outlined"
                label={"E-mail"}
              />
              <TextInput
                onChangeText={setPassword}
                secureTextEntry
                mode="outlined"
                label={"Password"}
              />
              <Text className="text-lg">
                You don't have an account?{" "}
                <Link className="underline" href={"/register"}>
                  Register Now
                </Link>
              </Text>
            </View>
            <Button
              textColor="white"
              style={{ backgroundColor: "black", paddingVertical: 7 }}
              mode="contained"
              onPress={handleLogin}
            >
              Login
            </Button>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}