const HCAPTCHA_VERIFY_URL = "https://api.hcaptcha.com/siteverify";

/** Returns true when both hCaptcha public site key and secret key are configured. */
export function isHcaptchaConfigured(): boolean {
  return Boolean(
    process.env.HCAPTCHA_SECRET_KEY?.trim() &&
      process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY?.trim()
  );
}

/** Verifies a frontend hCaptcha response token against hCaptcha's /siteverify API. */
export async function verifyHcaptchaToken(params: {
  token?: string | null;
  remoteIp?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  const secret = process.env.HCAPTCHA_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY?.trim();

  if (!secret || !siteKey) {
    return { success: true };
  }

  const token = params.token?.trim();
  if (!token) {
    return {
      success: false,
      error: "Please complete the security check before submitting.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      sitekey: siteKey,
    });
    const ip = params.remoteIp?.trim();
    if (
      ip &&
      ip !== "unknown" &&
      !ip.startsWith("127.") &&
      ip !== "::1"
    ) {
      body.set("remoteip", ip);
    }

    const res = await fetch(HCAPTCHA_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.error(`[hcaptcha] siteverify HTTP ${res.status}`);
      return {
        success: false,
        error: "Security verification failed. Please try again.",
      };
    }

    const result = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!result.success) {
      console.warn("[hcaptcha] Verification rejected:", result["error-codes"] ?? []);
      return {
        success: false,
        error: "Security check expired or invalid. Please try again.",
      };
    }

    return { success: true };
  } catch (err) {
    console.error("[hcaptcha] Verification request failed:", err);
    return {
      success: false,
      error: "Unable to reach verification service. Please try again.",
    };
  }
}
