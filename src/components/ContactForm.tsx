"use client";
import { useActionState, useEffect } from "react";
import { haptic } from "@/lib/haptics";
import { submitInquiry, type FormState } from "@/app/actions";
import { useT } from "@/i18n/client";
import { topicLabel } from "@/i18n/dict";

const TOPICS = ["Press", "Speaking", "Partnership", "Mentorship", "General"];

export default function ContactForm() {
  const { t, locale } = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(submitInquiry, { ok: false });
  useEffect(() => { if (state.ok) haptic("success"); else if (state.error) haptic("error"); }, [state]);
  if (state.ok)
    return (
      <div className="form done" role="status">
        <h3>{t("thanks")}</h3>
        <p>{t("thanksBody")}</p>
      </div>
    );
  return (
    <form className="form" action={action}>
      <label>{t("yourName")}<input name="name" required autoComplete="name" defaultValue={state.values?.name} /></label>
      <label>{t("email")}<input name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} /></label>
      <label>{t("topic")}<select name="topic" defaultValue={state.values?.topic}>{TOPICS.map((x) => <option key={x} value={x}>{topicLabel(locale, x)}</option>)}</select></label>
      <label>{t("message")}<textarea name="message" rows={5} required minLength={10} defaultValue={state.values?.message} /></label>
      <input type="hidden" name="locale" value={locale} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <p className="form-privacy">{t("formNote")}</p>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? t("sending") : t("send")}</button>
    </form>
  );
}
