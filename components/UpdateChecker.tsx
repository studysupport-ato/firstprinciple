"use client";

import { useEffect } from "react";

const BUILT = process.env.NEXT_PUBLIC_BUILD_ID ?? "dev";

// Reload once when a newer deployment is live. Phones keep the app open for hours (especially
// from the home screen), and without this they keep running yesterday's lesson code.
export function UpdateChecker() {
  useEffect(() => {
    if (BUILT === "dev") return;
    let busy = false;
    const check = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/build", { cache: "no-store" });
        const { id } = (await res.json()) as { id?: string };
        const key = `b2b-reloaded-for-${id}`;
        if (id && id !== "dev" && id !== BUILT && !sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          window.location.reload();
        }
      } catch {
        /* offline: try again later */
      } finally {
        busy = false;
      }
    };
    check();
    const timer = window.setInterval(check, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  return null;
}
