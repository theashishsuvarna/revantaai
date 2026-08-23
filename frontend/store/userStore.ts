"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SessionUser } from "@/lib/types";

type UserState = {
  token: string | null;
  email: string | null;
  name: string | null;
  setUser: (payload: SessionUser) => void;
  clearUser: () => void;
};

const emptyUser = {
  token: null,
  email: null,
  name: null
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      ...emptyUser,
      setUser: (payload) => set({ ...emptyUser, ...payload }),
      clearUser: () => set(emptyUser)
    }),
    { name: "revantaai-user" }
  )
);
