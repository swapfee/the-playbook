import { useEffect, useRef } from "react";
import { mutate as mutateCache } from "swr";
import {
  ACTIVITY_CHANNEL,
  ACTIVITY_EVENT,
  ACTIVITY_HEADER,
  ACTIVITY_PING_INTERVAL_MS,
  INACTIVITY_LIMIT_MS,
  SESSION_CHECK_EVENT,
  SESSION_ENDPOINT,
} from "../../lib/auth/inactivity-config";

// Real input only: navigation, scrolling, clicking, keyboard and touch.
const USER_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart", "touchmove", "scroll"] as const;

const TICK_MS = 5_000;
// A gap this long between ticks means the device slept or the tab was frozen.
const SLEEP_GAP_MS = 30_000;

type ChannelMessage = { type: "activity"; at: number } | { type: "expired" };

// Stops playback and drops every protected thing this page holds in memory.
export function clearProtectedClientState() {
  document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => {
    try {
      media.pause();
      media.removeAttribute("src");
      media.load();
    } catch {
      // The element is being torn down anyway.
    }
  });

  void mutateCache(() => true, undefined, { revalidate: false });

  if ("caches" in window) {
    void caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .catch(() => undefined);
  }
}

// The server is the only authority on whether a session is still alive. This
// hook reports genuine activity to it (throttled, leading and trailing edge),
// asks it again whenever the clock suggests time may be up or the device woke,
// and ends the session locally the moment it says so. It never extends a session
// on its own: only a reported interaction does, and the server refuses that once
// the limit has passed.
export function useInactivityGuard(onExpire: () => void) {
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  });

  useEffect(() => {
    let expiresAt = Date.now() + INACTIVITY_LIMIT_MS;
    let lastPingAt = 0;
    let lastTick = Date.now();
    let trailing: number | undefined;
    let checking = false;
    let ended = false;
    const channel = "BroadcastChannel" in window ? new BroadcastChannel(ACTIVITY_CHANNEL) : null;

    const end = (announce: boolean) => {
      if (ended) return;
      ended = true;
      if (announce) channel?.postMessage({ type: "expired" } satisfies ChannelMessage);
      expireRef.current();
    };

    const applyRemaining = async (response: Response) => {
      const body = (await response.json().catch(() => null)) as { remainingMs?: unknown } | null;
      if (typeof body?.remainingMs !== "number") return;
      expiresAt = Date.now() + body.remainingMs;
    };

    // Asks without extending anything.
    const verify = async () => {
      if (checking || ended) return;
      checking = true;
      try {
        const response = await fetch(SESSION_ENDPOINT, { credentials: "same-origin", cache: "no-store" });
        if (response.status === 401) end(true);
        else if (response.ok) await applyRemaining(response);
      } catch {
        // Offline: if the window has passed there is nothing left to show.
        if (Date.now() >= expiresAt) end(true);
      } finally {
        checking = false;
      }
    };

    const sendPing = async () => {
      window.clearTimeout(trailing);
      trailing = undefined;
      lastPingAt = Date.now();
      try {
        const response = await fetch(SESSION_ENDPOINT, {
          method: "POST",
          headers: { [ACTIVITY_HEADER]: "1" },
          credentials: "same-origin",
          cache: "no-store",
          keepalive: true,
        });
        if (response.status === 401) {
          end(true);
        } else if (response.ok) {
          await applyRemaining(response);
          channel?.postMessage({ type: "activity", at: Date.now() } satisfies ChannelMessage);
        }
      } catch {
        // Offline: the next real interaction tries again.
      }
    };

    const noteActivity = () => {
      if (ended) return;
      const due = lastPingAt + ACTIVITY_PING_INTERVAL_MS;
      const now = Date.now();
      if (now >= due) void sendPing();
      else if (trailing === undefined) trailing = window.setTimeout(() => void sendPing(), due - now);
    };

    const onUserEvent = (event: Event) => {
      if (event.isTrusted) noteActivity();
    };
    const onResume = () => {
      if (document.visibilityState === "visible") void verify();
    };
    const onCheckRequested = () => void verify();

    for (const name of USER_EVENTS) {
      window.addEventListener(name, onUserEvent, { capture: true, passive: true });
    }
    window.addEventListener(ACTIVITY_EVENT, noteActivity);
    window.addEventListener(SESSION_CHECK_EVENT, onCheckRequested);
    window.addEventListener("pageshow", onResume);
    window.addEventListener("focus", onResume);
    window.addEventListener("online", onResume);
    document.addEventListener("visibilitychange", onResume);

    if (channel) {
      channel.onmessage = (event: MessageEvent<ChannelMessage>) => {
        if (event.data.type === "expired") end(false);
        else if (event.data.type === "activity") {
          expiresAt = Math.max(expiresAt, event.data.at + INACTIVITY_LIMIT_MS);
        }
      };
    }

    const timer = window.setInterval(() => {
      const now = Date.now();
      const slept = now - lastTick > SLEEP_GAP_MS;
      lastTick = now;
      if (slept || now >= expiresAt) void verify();
    }, TICK_MS);

    void verify();

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(trailing);
      for (const name of USER_EVENTS) window.removeEventListener(name, onUserEvent, { capture: true });
      window.removeEventListener(ACTIVITY_EVENT, noteActivity);
      window.removeEventListener(SESSION_CHECK_EVENT, onCheckRequested);
      window.removeEventListener("pageshow", onResume);
      window.removeEventListener("focus", onResume);
      window.removeEventListener("online", onResume);
      document.removeEventListener("visibilitychange", onResume);
      channel?.close();
    };
  }, []);
}
