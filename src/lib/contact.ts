import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, WHATSAPP_NUMBER } from "../config";

/** wa.me deep link that opens a chat with the business, message pre-filled. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** True inside the Android app (Capacitor), false in a normal browser. */
export function isNativeApp(): boolean {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

/**
 * Open a link outside the app. In the Android app, navigating to an external
 * URL hands it to the system (WhatsApp, the browser); a pop-up window would
 * have nowhere to go.
 */
export function openUrl(url: string) {
  if (isNativeApp()) window.location.href = url;
  else window.open(url, "_blank", "noopener,noreferrer");
}

export function openWhatsApp(message: string) {
  openUrl(whatsappUrl(message));
}

/**
 * Insert one row into a public Supabase table (insert-only RLS).
 * Returns false instead of throwing so the UI can show a friendly retry.
 */
export async function saveRow(table: "waitlist" | "requests", row: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      keepalive: true, // still delivered if the tab switches to WhatsApp
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    // 409 = this email is already on the list, which is a success for the visitor.
    return res.ok || res.status === 409;
  } catch {
    return false;
  }
}
