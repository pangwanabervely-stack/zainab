"use server";
import { headers } from "next/headers";
import { Resend } from "resend";
import { isLocale, DEFAULT_LOCALE } from "@/i18n/config";
import { translate } from "@/i18n/dict";

export type FormState = { ok: boolean; error?: string; values?: { name: string; email: string; topic: string; message: string } };

const hits = new Map<string, number[]>(); // per-instance soft limit; the honeypot does most of the work

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function submitInquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("website") ?? "") !== "") return { ok: true }; // honeypot: pretend success to bots
  const raw = String(fd.get("locale") ?? "");
  const t = (k: Parameters<typeof translate>[1]) => translate(isLocale(raw) ? raw : DEFAULT_LOCALE, k);
  const name = String(fd.get("name") ?? "").trim().slice(0, 120);
  const email = String(fd.get("email") ?? "").trim().slice(0, 200);
  const topic = String(fd.get("topic") ?? "General").slice(0, 60);
  const message = String(fd.get("message") ?? "").trim().slice(0, 4000);
  const values = { name, email, topic, message }; // handed back on errors so React 19 does not wipe what the visitor typed
  if (name.length < 2) return { ok: false, error: t("errName"), values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: t("errEmail"), values };
  if (message.length < 10) return { ok: false, error: t("errMessage"), values };

  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 5) return { ok: false, error: t("errRate"), values };
  hits.set(ip, [...recent, now]);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] RESEND_API_KEY / CONTACT_TO not set. Message from dev form:", { name, email, topic, message });
      return { ok: true };
    }
    return { ok: false, error: t("errOff"), values };
  }

  const { error } = await new Resend(key).emails.send({
    from: process.env.CONTACT_FROM ?? "Zainab Ansell <onboarding@resend.dev>",
    to: to.split(",").map((s) => s.trim()),
    replyTo: email,
    subject: `[${topic}] New message from ${name}`,
    html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;<br>Topic: ${esc(topic)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
    text: `${name} <${email}>\nTopic: ${topic}\n\n${message}`,
  });
  if (error) {
    console.error("[contact] resend failed", error);
    return { ok: false, error: t("errSend"), values };
  }
  return { ok: true };
}
