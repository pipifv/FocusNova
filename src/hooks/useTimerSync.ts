"use client";
import { useEffect } from "react";
import { useTimerStore } from "@/stores/timer-store";

export function useTimerSync() {
  const syncFromPeer = useTimerStore(s => s.syncFromPeer);
  const getSnapshot = useTimerStore(s => s.getSnapshot);

  useEffect(() => {
    const channel = new BroadcastChannel("focusnova:timer-channel");
    channel.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === "STATE_CHANGE") syncFromPeer(payload);
      else if (type === "REQUEST_STATE") channel.postMessage({ type: "STATE_CHANGE", payload: getSnapshot() });
    };
    channel.postMessage({ type: "REQUEST_STATE" });
    return () => channel.close();
  }, []);
}
