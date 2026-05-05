import ShareNoteModal from "@/components/ShareNoteModal";
import { api } from "@/constants/axios";
import { useNoteStore } from "@/store/AppStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useGlobalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Icon, Menu } from "react-native-paper";
import Toast from "react-native-toast-message";

const LogoutButton = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("LoggedinUser");
      Toast.show({ type: "success", text1: "Logged out" });
      router.replace("/(auth)");
    } catch {
      Toast.show({ type: "error", text1: "Logout failed" });
    }
  };

  return (
    <TouchableOpacity className="pl-2" onPress={handleLogout}>
      <Icon source="logout" size={25} color="red" />
    </TouchableOpacity>
  );
};

const Action = () => {
  const { id } = useGlobalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuVisible, setMenuVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);

  const { title, content, setTitle, setContent } = useNoteStore();

  const deleteMutation = useMutation({
    mutationFn: async () => api.post("delete-note", { id }),
    onSuccess: async (res) => {
      if (res.status === 200) {
        Toast.show({
          type: "success",
          text1: "Note Deleted",
        });
        await queryClient.invalidateQueries({ queryKey: ["notes"] });
        await queryClient.invalidateQueries({ queryKey: ["note", id] });
        router.back();
      }
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Error While deleting",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => api.post("edit-note", { id, title, content }),
    onSuccess: async (res) => {
      if (res.status === 200) {
        Toast.show({
          type: "success",
          text1: "Note Updated",
        });
        await queryClient.invalidateQueries({ queryKey: ["notes"] });
        await queryClient.invalidateQueries({ queryKey: ["note", id] });
        router.back();
        setTitle("");
        setContent("");
      }
    },
    onError: (error) => {
      Toast.show({
        type: "error",
        text1: "Error While updating",
      });
    },
  });

  const handleDelete = async () => {
    setMenuVisible(false);
    deleteMutation.mutate();
    router.replace("/(main)");
  };

  const handleShare = async () => {
    setMenuVisible(false);
    setShareModalVisible(true);
  };

  const handleUpdate = async () => {
    updateMutation.mutate();
    router.replace("/(main)");
  };

  return (
    <>
      <ShareNoteModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
        noteId={String(id ?? "")}
      />
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <TouchableOpacity
            className="mr-4 px-3"
            onPress={() => setMenuVisible(true)}
          >
            <Icon source="dots-vertical" size={28} color="black" />
          </TouchableOpacity>
        }
      >
        <Menu.Item onPress={handleShare} title="Share" />
        <Menu.Item onPress={handleDelete} title="Delete" />
      </Menu>
      <TouchableOpacity className="px-3" onPress={handleUpdate}>
        <Icon source="check" size={28} color="black" />
      </TouchableOpacity>
    </>
  );
};

const _layout = () => {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: "#E5E7EB" } }}>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: "Shared Notes ./",
          headerRight: () => <LogoutButton />,
        }}
      />
      <Stack.Screen
        name="create-note/[id]"
        options={{
          headerBackButtonDisplayMode: "minimal",
          headerTitle: "",
          headerRight: () => <Action />,
        }}
      />
    </Stack>
  );
};

export default _layout;
