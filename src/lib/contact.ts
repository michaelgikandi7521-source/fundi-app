import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, WHATSAPP_NUMBER } from "../config";

/** Valid WhatsApp number for wa.me: digits only, international format (Kenya: 254 + 9 digits). */
export function isValidWhatsAppNumber(n: string | undefined): n is string {
  return Boolean(n && /^254[17]\d{8}$/.test(n));
}

/** wa.me deep link with the message pre-filled; goes to the business unless `to` is given. */
export function whatsappUrl(message: string, to: string = WHATSAPP_NUMBER): string {
  return `https://wa.me/${to}?text=${encodeURIComponent(message)}`;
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

export function openWhatsApp(message: string, to?: string) {
  openUrl(whatsappUrl(message, to));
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
