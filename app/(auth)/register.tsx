import BgDesign from "@/components/BgDesign";
import { supabase } from "@/supabase/client";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { Button, TextInput } from "react-native-paper";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, SetPassword] = useState("");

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

  const handleRegister = async () => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (data.user) {
      router.push("/(auth)");
      Toast.show({
        type: "success",
        text1: "Registered Successfully",
      });
    } else {
      Toast.show({
        type: "error",
        text1: error?.message || "SomeThing went wrong",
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
          <Text className="text-4xl font-bold">
            Register Now to Get Started.
          </Text>
          <View className="flex gap-4">
            <TextInput
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              label={"E-mail"}
            />
            <TextInput
              value={password}
              onChangeText={SetPassword}
              mode="outlined"
              label={"Password"}
            />
            <Text className="text-lg">
              You don't have an account?{" "}
              <Link className="underline" href={"/"}>
                Login Now
              </Link>
            </Text>
          </View>
          <Button
            textColor="white"
            style={{ backgroundColor: "black" }}
            mode="contained"
            onPress={handleRegister}
          >
            Register
          </Button>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
