"use client";

import { useEffect, useRef } from "react";

interface HCaptchaRenderParams {
  sitekey: string;
  theme?: "light" | "dark";
  size?: "normal" | "compact" | "invisible";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: (errCode: string) => void;
}

interface HCaptchaApi {
  render: (container: HTMLElement, params: HCaptchaRenderParams) => string | number;
  reset: (widgetId?: string | number) => void;
  remove: (widgetId: string | number) => void;
}

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi;
    __jarwixHcaptchaOnLoad?: () => void;
  }
}

const HCAPTCHA_SCRIPT_SRC =
  "https://js.hcaptcha.com/1/api.js?render=explicit&onload=__jarwixHcaptchaOnLoad";

let scriptPromise: Promise<HCaptchaApi> | null = null;

function loadHcaptchaScript(): Promise<HCaptchaApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("hCaptcha requires a browser environment."));
  }
  if (window.hcaptcha?.render) {
    return Promise.resolve(window.hcaptcha);
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<HCaptchaApi>((resolve, reject) => {
    window.__jarwixHcaptchaOnLoad = () => {
      if (window.hcaptcha?.render) {
        resolve(window.hcaptcha);
      } else {
        scriptPromise = null;
        reject(new Error("hCaptcha loaded without render API."));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://js.hcaptcha.com/1/api.js"]'
    );
    if (existing) {
      if (window.hcaptcha?.render) {
        resolve(window.hcaptcha);
      }
      return;
    }

    const script = document.createElement("script");
    script.src = HCAPTCHA_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Failed to load hCaptcha script."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Dark-themed explicit hCaptcha challenge widget safe across multiple forms/modals in React 19.
 */
export default function HCaptchaWidget({
  onTokenChange,
  resetKey = 0,
  onLoadError,
  size = "normal",
}: {
  onTokenChange: (token: string | null) => void;
  resetKey?: number;
  onLoadError?: (message: string) => void;
  size?: "normal" | "compact";
}) {
  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY?.trim() || "";
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | number | null>(null);
  const onTokenRef = useRef(onTokenChange);
  const onLoadErrorRef = useRef(onLoadError);

  useEffect(() => {
    onTokenRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    onLoadErrorRef.current = onLoadError;
  }, [onLoadError]);

  useEffect(() => {
    if (!siteKey) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    loadHcaptchaScript()
      .then((api) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = "";
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          theme: "dark",
          size,
          callback: (token) => {
            onTokenRef.current(token);
          },
          "expired-callback": () => {
            onTokenRef.current(null);
          },
          "error-callback": () => {
            onTokenRef.current(null);
          },
        });
      })
      .catch((err) => {
        if (!cancelled) {
          onLoadErrorRef.current?.(
            err instanceof Error ? err.message : "Failed to initialize captcha."
          );
        }
      });

    return () => {
      cancelled = true;
      onTokenRef.current(null);
      if (widgetIdRef.current !== null && window.hcaptcha?.remove) {
        try {
          window.hcaptcha.remove(widgetIdRef.current);
        } catch {
          // Ignore already-detached DOM node
        }
        widgetIdRef.current = null;
      }
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [siteKey, size]);

  useEffect(() => {
    if (resetKey === 0) return;
    onTokenRef.current(null);
    if (widgetIdRef.current !== null && window.hcaptcha?.reset) {
      try {
        window.hcaptcha.reset(widgetIdRef.current);
      } catch {
        // Ignore if widget is not yet mounted
      }
    }
  }, [resetKey]);

  if (!siteKey) return null;

  return (
    <div className="max-w-full overflow-x-auto">
      <div ref={containerRef} className="min-h-[78px]" />
    </div>
  );
}
