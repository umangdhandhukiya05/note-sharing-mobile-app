import { api } from "@/constants/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  ActivityIndicator,
  Button,
  Divider,
  IconButton,
  Text,
} from "react-native-paper";
import Toast from "react-native-toast-message";

type UserItem = {
  id: string;
  email?: string;
  display_name?: string;
  name?: string;
};

type SharedUserItem = {
  id?: string;
  permission?: "view" | "edit" | string;
  user?: {
    id: string;
    display_name: string;
    email: string;
  };
};

type ShareNoteModalProps = {
  visible: boolean;
  onClose: () => void;
  noteId: string;
};

export default function ShareNoteModal({
  visible,
  onClose,
  noteId,
}: ShareNoteModalProps) {
  const queryClient = useQueryClient();

  const [userOpen, setUserOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [permOpen, setPermOpen] = useState(false);
  const [permission, setPermission] = useState<"view" | "edit">("view");
  const [permItems, setPermItems] = useState([
    { label: "View", value: "view" },
    { label: "Edit", value: "edit" },
  ]);

  const usersQuery = useQuery({
    queryKey: ["all-users"],
    queryFn: async () => {
      const res = await api.get("get-allUser");
      return res.data;
    },
    enabled: visible,
  });

  const sharedUsersQuery = useQuery({
    queryKey: ["shared-users", noteId],
    queryFn: async () => {
      const res = await api.post("get-shared-user", { note_id: noteId });
      return res.data;
    },
    enabled: visible && !!noteId,
  });

  const userItems = useMemo(() => {
    return (usersQuery.data ?? []).map((user: UserItem) => ({
      label: user.email,
      value: user.id,
    }));
  }, [usersQuery.data]);

  const shareMutation = useMutation({
    mutationFn: async () => {
      return api.post("share-note", {
        note_id: noteId,
        user_id: selectedUserId,
        permission,
      });
    },
    onSuccess: async () => {
      Toast.show({ type: "success", text1: "Note shared" });
      setSelectedUserId(null);
      setPermission("view");
      await queryClient.invalidateQueries({
        queryKey: ["shared-users", noteId],
      });
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Error while sharing" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (share_id: string) => {
      return api.post("remove-share", {
        share_id,
      });
    },
    onSuccess: async () => {
      Toast.show({ type: "success", text1: "Access removed" });
      await queryClient.invalidateQueries({
        queryKey: ["shared-users", noteId],
      });
    },
    onError: () => {
      Toast.show({ type: "error", text1: "Error removing access" });
    },
  });

  const handleShare = () => {
    if (!selectedUserId) {
      Toast.show({ type: "error", text1: "Select a user first" });
      return;
    }
    shareMutation.mutate();
  };

  const handleRemoveShare = (sharedUserId: string) => {
    removeMutation.mutate(sharedUserId);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40">
        <Pressable className="flex-1" onPress={onClose} />

        <View
          className="mt-auto rounded-t-3xl bg-white p-4 pb-10"
          style={{ minHeight: "50%" }}
        >
          <Text variant="titleMedium" className="mb-4">
            Share Note
          </Text>

          <View className="mb-4" style={{ zIndex: 3000 }}>
            <Text className="mb-2 text-gray-600">User</Text>
            <DropDownPicker
              open={userOpen}
              value={selectedUserId}
              items={userItems}
              setOpen={setUserOpen}
              setValue={setSelectedUserId}
              placeholder="Select user"
              listMode="SCROLLVIEW"
              scrollViewProps={{ nestedScrollEnabled: true }}
              onOpen={() => setPermOpen(false)}
              style={{ borderColor: "#e5e7eb", borderRadius: 12 }}
              dropDownContainerStyle={{ borderColor: "#e5e7eb" }}
              loading={usersQuery.isLoading}
            />
          </View>

          <View className="mb-6" style={{ zIndex: 2000 }}>
            <Text className="mb-2 text-gray-600">Permission</Text>
            <DropDownPicker
              open={permOpen}
              value={permission}
              items={permItems}
              setOpen={setPermOpen}
              setValue={setPermission}
              listMode="SCROLLVIEW"
              onOpen={() => setUserOpen(false)}
              style={{ borderColor: "#e5e7eb", borderRadius: 12 }}
              dropDownContainerStyle={{ borderColor: "#e5e7eb" }}
            />
          </View>

          <Button
            mode="contained"
            onPress={handleShare}
            loading={shareMutation.isPending}
            disabled={shareMutation.isPending}
            style={{ borderRadius: 12, backgroundColor: "black" }}
          >
            Share
          </Button>

          <Divider className="my-6" />

          <Text variant="titleSmall" className="mb-2">
            Shared Users
          </Text>
          <ScrollView className="max-h-40">
            {sharedUsersQuery.isLoading ? (
              <ActivityIndicator />
            ) : (
              sharedUsersQuery.data?.map((item: SharedUserItem) => (
                <View
                  key={item.id}
                  className="py-2 flex-row justify-between items-center border-b border-gray-100"
                >
                  <View className="w-full flex flex-row justify-between items-center">
                    <View>
                      <Text className="font-medium text-lg">
                        {item?.user?.display_name}
                      </Text>
                      <Text className="text-sm text-gray-500">
                        Permission : {item.permission}
                      </Text>
                    </View>
                    <IconButton
                      icon="delete"
                      size={20}
                      loading={removeMutation.isPending}
                      onPress={() => handleRemoveShare(item.id!)}
                    />
                  </View>
                </View>
              ))
            )}
            {!sharedUsersQuery.data?.length && !sharedUsersQuery.isLoading && (
              <Text className="text-gray-400 text-center py-4">
                No one has access yet
              </Text>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
