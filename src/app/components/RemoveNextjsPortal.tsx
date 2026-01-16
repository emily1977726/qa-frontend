"use client";

import { useEffect } from "react";

export default function RemoveNextjsPortal() {
  useEffect(() => {
    // 移除 nextjs-portal 元素
    const removePortal = () => {
      const portal = document.querySelector("nextjs-portal");
      if (portal) {
        portal.remove();
      }
    };

    // 立即執行一次
    removePortal();

    // 使用 MutationObserver 監聽 DOM 變化，確保元素被添加後立即移除
    const observer = new MutationObserver(() => {
      removePortal();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return null;
}
