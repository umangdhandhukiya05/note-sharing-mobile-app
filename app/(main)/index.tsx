import Card from "@/components/Card";
import { api } from "@/constants/axios";
import { Note } from "@/constants/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { FAB, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const index = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);

  const getProfile = async () => {
    const loggedinUser = await AsyncStorage.getItem("LoggedinUser");
    if (loggedinUser !== null) {
      try {
        setProfile(JSON.parse(loggedinUser));
      } catch (e) {
        setProfile(null);
      }
    } else {
      setProfile(null);
    }
    setCheckedAuth(true);
  };

  const {
    data: notes,
    isError: isNotesError,
    isFetched: isNotesFetched,
  } = useQuery<Note[]>({
    queryKey: ["notes"],
    queryFn: async () => {
      const res = await api.get("fetch-note");
      return res.data;
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async () => {
      const title = "";
      const content = "";
      return api.post("create-note", { title, content });
    },
    onSuccess: async (res) => {
      if (res.status === 200) {
        Toast.show({
          type: "success",
          text1: "Note created",
        });
        await queryClient.invalidateQueries({ queryKey: ["notes"] });
        router.push(`/create-note/${res.data.data.id}`);
      }
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Faild to Fetch",
      });
    },
  });

  const handleAddNote = async () => {
    createNoteMutation.mutate();
  };

  const loggedInUserId = profile?.id;
  const myNotes = (notes ?? []).filter(
    (note) => !!loggedInUserId && note.owner_id === loggedInUserId,
  );
  const collaborativeNotes = (notes ?? []).filter(
    (note) => !loggedInUserId || note.owner_id !== loggedInUserId,
  );

  useEffect(() => {
    getProfile();
  }, []);

  useEffect(() => {
    if (isNotesFetched && isNotesError) {
      Toast.show({
        type: "error",
        text1: "Faild to Fetch",
      });
    }
  }, [isNotesFetched, isNotesError]);

  useEffect(() => {
    if (checkedAuth && !profile) {
      router.replace("/(auth)");
      Toast.show({
        type: "error",
        text1: "You need to login first",
      });
    }
  }, [checkedAuth, profile, router]);

  if (!checkedAuth) {
    return null;
  }

  return (
    <SafeAreaView
      className="flex-1 relative bg-gray-200"
      edges={["bottom", "left", "right"]}
    >
      <ScrollView className="p-2">
        <View className="pb-16">
          <Text className="px-1 py-2 text-base font-semibold text-gray-700">
            My Notes
          </Text>
          {myNotes.map((note) => {
            return (
              <TouchableOpacity
                key={note.id}
                onPress={() => router.push(`/create-note/${note.id}`)}
              >
                <Card note={note} />
              </TouchableOpacity>
            );
          })}

          <Text className="px-1 pt-3 pb-2 text-base font-semibold text-gray-700">
            Collabrative Notes
          </Text>
          {collaborativeNotes.map((note) => {
            return (
              <TouchableOpacity
                key={note.id}
                onPress={() => router.push(`/create-note/${note.id}`)}
              >
                <Card note={note} />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
      <FAB
        icon="plus"
        style={{
          backgroundColor: "black",
          position: "absolute",
          right: 40,
          bottom: 40,
        }}
        onPress={handleAddNote}
        color="white"
      />
    </SafeAreaView>
  );
};

export default index;

const styles = StyleSheet.create({});
