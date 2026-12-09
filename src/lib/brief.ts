/**
 * AVORRIA — where a brief goes.
 *
 * HANDOFF.md §3 specifies Supabase, and the standing rules say not to
 * fake success. So: with credentials configured the brief is inserted
 * into the `briefs` table and the form reports what actually happened.
 * Without them the form refuses to claim anything — it tells the
 * visitor it is not connected and gives them the studio address.
 *
 * Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, and
 * create the table with row-level security allowing anonymous insert
 * only. The anon key is a public key by design; the table's policy is
 * what protects the data, not the key.
 */

export const STUDIO_EMAIL = "hello@avorria.com";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const briefConfigured = Boolean(URL_ && KEY);

export interface Brief {
  name: string;
  email: string;
  company: string;
  needs: string[];
  msg: string;
}

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "unconfigured" | "failed"; detail?: string };

export async function sendBrief(brief: Brief): Promise<SendResult> {
  if (!briefConfigured) return { ok: false, reason: "unconfigured" };

  try {
    const res = await fetch(`${URL_}/rest/v1/briefs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name: brief.name,
        email: brief.email,
        company: brief.company || null,
        needs: brief.needs,
        message: brief.msg || null,
      }),
    });
    if (!res.ok) {
      return { ok: false, reason: "failed", detail: `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: "failed", detail: (e as Error).message };
  }
}
