"use client";

import { useEffect, useState } from "react";

const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL || "https://apps.apple.com/";
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || "https://play.google.com/store";
const MOBILE_INFO_URL = process.env.NEXT_PUBLIC_MOBILE_INFO_URL || "/";
const WORKFORCE_APP_SCHEME = process.env.NEXT_PUBLIC_WORKFORCE_APP_SCHEME || "saveonlabourmobile://";

export default function WorkforceAppButton() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    setIsMobile(/iphone|ipad|ipod|android/.test(ua));
  }, []);

  function handleClick() {
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = /android/.test(ua);
    const isIOS = /iphone|ipad|ipod/.test(ua);

    if (!isAndroid && !isIOS) {
      window.location.href = MOBILE_INFO_URL;
      return;
    }

    const storeUrl = isIOS ? APP_STORE_URL : PLAY_STORE_URL;
    const timeout = window.setTimeout(() => {
      if (!document.hidden) {
        window.location.href = storeUrl;
      }
    }, 1200);

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.clearTimeout(timeout);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange, { once: true });
    window.location.href = WORKFORCE_APP_SCHEME;
  }

  return (
    <button className="btn btn-secondary" type="button" onClick={handleClick}>
      {isMobile ? "Open Workforce App" : "Download Workforce App"}
    </button>
  );
}
