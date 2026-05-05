import { api } from "@/constants/axios";
import { useNoteStore } from "@/store/AppStore";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateNoteScreen() {
  // const [titleC, setTitleC] = useState("");
  // const [contentC, setContentC] = useState("");
  const { title, setTitle, content, setContent } = useNoteStore();

  const { id } = useLocalSearchParams();

  const { data: note } = useQuery({
    queryKey: ["note", id],
    queryFn: async () => {
      const res = await api.get(`fetch-single-note?id=${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (!note) {
      return;
    }

    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
  }, [note, setTitle, setContent]);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-gray-200">
      <KeyboardAvoidingView
        className="flex-1 bg-gray-200"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1 px-4 pt-4"
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            placeholder="Title"
            mode="flat"
            value={title}
            onChangeText={setTitle}
            activeUnderlineColor="transparent"
            underlineColor="transparent"
            multiline
            style={{ backgroundColor: "transparent", fontSize: 28 }}
          />

          <TextInput
            placeholder="Start writing..."
            mode="flat"
            value={content}
            onChangeText={setContent}
            multiline
            autoFocus
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            style={{ backgroundColor: "transparent" }}
            contentStyle={{
              textAlignVertical: "top",
              fontSize: 18,
              fontWeight: 400,
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
