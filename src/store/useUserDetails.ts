import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from './mmkvStorage';

type UserDetails = {
  id?: string;
  inspectorName?: string;
  email?: string;
  inspectorPhone?: string;
  role?: string;
  user_details?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
    role?: string;
    token?: string;
  };
};

type UserStore = {
  userDetails: UserDetails | null;
  accessToken: string | null;
  setUserDetails: (data: UserDetails) => void;
  setAccessToken: (token: string) => void;
  clearUserDetails: () => void;
  logout: () => void;
};

export const useUserDetails = create<UserStore>()(
  persist(
    set => ({
      userDetails: null,
      accessToken: null,

      setUserDetails: data =>
        set({
          userDetails: data,
        }),

      setAccessToken: token =>
        set({
          accessToken: token,
        }),

      clearUserDetails: () =>
        set({
          userDetails: null,
          accessToken: null,
        }),

      logout: () =>
        set({
          userDetails: null,
          accessToken: null,
        }),
    }),
    {
      name: 'user-details-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
