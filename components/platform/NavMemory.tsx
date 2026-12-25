"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Remembers the last page a student was on before opening a lesson (a topic page, the course
// page with its map, the dashboard...) and how far down it they had scrolled, so the lesson's
// back arrow returns them to exactly that spot.
const BACK_KEY = "b2b-back";
const RESTORE_KEY = "b2b-back-restore";
const scrollKey = (url: string) => `b2b-scroll:${url}`;
const isLesson = (path: string) => /\/lesson\//.test(path);

export function readLessonBack(courseId: string): string | null {
  try {
    const url = sessionStorage.getItem(BACK_KEY);
    return url && url.startsWith(`/courses/${courseId}`) ? url : null;
  } catch {
    return null;
  }
}

export function markLessonBackRestore() {
  try {
    sessionStorage.setItem(RESTORE_KEY, "1");
  } catch {}
}

export function NavMemory() {
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.toString();

  useEffect(() => {
    if (!pathname || isLesson(pathname)) return;
    const url = query ? `${pathname}?${query}` : pathname;
    try {
      sessionStorage.setItem(BACK_KEY, url);
    } catch {}

    let timer = 0;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        try {
          sessionStorage.setItem(scrollKey(url), String(window.scrollY));
        } catch {}
      }, 120);
    };
    window.addEventListener("scroll", save, { passive: true });

    // Coming back from a lesson: wait for the page to grow tall enough, then jump to the saved spot.
    let tries = 0;
    let raf = 0;
    try {
      if (sessionStorage.getItem(RESTORE_KEY) === "1") {
        sessionStorage.removeItem(RESTORE_KEY);
        const target = Number(sessionStorage.getItem(scrollKey(url)) ?? 0);
        const attempt = () => {
          const room = document.documentElement.scrollHeight - window.innerHeight;
          if (room >= target - 4 || tries > 90) window.scrollTo(0, Math.min(target, Math.max(0, room)));
          else {
            tries += 1;
            raf = window.requestAnimationFrame(attempt);
          }
        };
        if (target > 0) raf = window.requestAnimationFrame(attempt);
      }
    } catch {}

    return () => {
      window.removeEventListener("scroll", save);
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, [pathname, query]);

  return null;
}
