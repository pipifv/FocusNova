import { create } from "zustand";

interface RefreshState {
  lastRecordTimestamp: number;
  notifyRecordSaved: () => void;
}

export const useRefreshStore = create<RefreshState>()((set) => ({
  lastRecordTimestamp: 0,
  notifyRecordSaved: () => set({ lastRecordTimestamp: Date.now() }),
}));
