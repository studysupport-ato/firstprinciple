"use client";

import { useEffect, useRef, useState } from "react";

// Put this as the last child of a scrolling area. While there is more content below the fold,
// a "More below" chip sits at the bottom edge; it disappears once the student reaches the end.
export function ScrollMore({ className = "", page = false }: { className?: string; page?: boolean }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  // On phones the whole page can scroll instead of the lesson pane; then the chip is pinned to the screen.
  const [pageMode, setPageMode] = useState(false);

  useEffect(() => {
    const box = anchor.current?.parentElement;
    if (!box) return;
    const check = () => {
      const visible = box.getClientRects().length > 0 && getComputedStyle(anchor.current!).display !== "none";
      const inBox = box.scrollHeight - box.clientHeight - box.scrollTop > 28;
      const doc = document.scrollingElement ?? document.documentElement;
      const inPage = page && visible && doc.scrollHeight - window.innerHeight - window.scrollY > 28;
      setPageMode(!inBox && inPage);
      setMore(visible && (inBox || inPage));
    };
    check();
    box.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    window.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(box);
    Array.from(box.children).forEach((child) => ro.observe(child));
    const mo = new MutationObserver(check);
    mo.observe(box, { childList: true, subtree: true });
    return () => {
      box.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      window.removeEventListener("scroll", check);
      ro.disconnect();
      mo.disconnect();
    };
  }, [page]);

  return (
    <div
      ref={anchor}
      className={`pointer-events-none z-30 flex h-0 shrink-0 justify-center ${pageMode ? "fixed inset-x-0 bottom-28" : "sticky bottom-3"} ${className}`}
      aria-hidden={!more}
    >
      <button
        type="button"
        tabIndex={more ? 0 : -1}
        onClick={() => {
          if (pageMode) {
            window.scrollBy({ top: window.innerHeight * 0.7, behavior: "smooth" });
            return;
          }
          const box = anchor.current?.parentElement;
          box?.scrollBy({ top: box.clientHeight * 0.8, behavior: "smooth" });
        }}
        className={`scroll-more pointer-events-auto -translate-y-full rounded-full border border-[#E9BC3A] bg-[#FFF6D6] px-4 py-2 text-sm font-semibold text-[#1E1C18] shadow-md transition-opacity duration-300 ${
          more ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        More below <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}
