import { Note } from "@/constants/types";
import React from "react";
import { Text, View } from "react-native";

const Card = ({ note }: { note: Note }) => {
  return (
    <View className="p-4 m-2 rounded-xl bg-white">
      <Text className="text-xl">{note.title}</Text>
      <Text className="mt-2 text-base">
        {note.content.slice(0, 54)}...
      </Text>
    </View>
  );
};

export default Card;
