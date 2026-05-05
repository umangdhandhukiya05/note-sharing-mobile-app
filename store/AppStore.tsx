import { create } from "zustand";

type NoteStore = {
  title: string;
  content: string;
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
};

export const useNoteStore = create<NoteStore>((set) => ({
  title: "",
  content: "",
  setTitle: (title) => set({ title }),
  setContent: (content) => set({ content }),
}));
