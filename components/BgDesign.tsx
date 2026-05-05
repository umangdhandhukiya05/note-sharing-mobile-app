import { StyleSheet, Text, View } from "react-native";
import React from "react";

const BgDesign = () => {
  return (
    <View className="flex-row justify-center">
      <View
        className="h-96 w-26 rounded-full p-10 border border-white border-t-0 animate-pulse"
        id="one"
      ></View>
      <View
        className="h-52 w-26 rounded-full p-10 border border-white border-b-0 animate-ping delay-300"
        id="two"
      ></View>
      <View
        className="h-80 w-26 rounded-full p-10 border border-white border-t-0 animate-pulse"
        id="three"
      ></View>
      <View
        className="h-90 w-26 rounded-full p-10 border border-white border-b-0 animate-pulse"
        id="four"
      ></View>
      <View
        className="h-72 w-26 rounded-full p-10 border border-white border-t-0 animate-ping"
        id="five"
      ></View>
    </View>
  );
};

export default BgDesign;
