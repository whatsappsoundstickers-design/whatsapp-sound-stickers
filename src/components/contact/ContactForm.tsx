"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy, Loader2, Send, ShieldAlert } from "lucide-react";

const TOPICS = [
  { value: "general", label: "General Question or Feedback" },
  { value: "bug", label: "Browser Compatibility / Bug Report" },
  { value: "copyright", label: "Copyright / DMCA Removal Request" },
  { value: "privacy", label: "Privacy / GDPR / Data Deletion Request" },
  { value: "channel", label: "WhatsApp Channel Moderation Issue" },
];

export function ContactForm() {
  const [topic, setTopic] = useState("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const handleCopyDraft = async () => {
    const label =
      TOPICS.find((t) => t.value === topic)?.label || "General Inquiry";
    const draft = [
      `Topic: ${label}`,
      `From: ${name.trim() || "(Your Name)"} <${email.trim() || "(Your Email)"}>`,
      `Subject: ${subject.trim() || "(Subject)"}`,
      referenceUrl.trim() ? `Reference URL: ${referenceUrl.trim()}` : "",
      "",
      message.trim() || "(Message details)",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(draft);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      // Ignore if clipboard permission denied
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessRef(null);

    if (!consent) {
      setError(
        "Please check the consent box so we can use your contact details to reply."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          referenceUrl: referenceUrl.trim(),
          message: message.trim(),
          website,
          consent,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || `Could not submit message (HTTP ${res.status}).`
        );
      }

      setSuccessRef(data.referenceId || "RECEIVED");
      setName("");
      setEmail("");
      setSubject("");
      setReferenceUrl("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Submission failed. Please try again later."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div
        role="status"
        className="rounded-2xl border-2 border-[#17172D] bg-[#A8E6C2]/45 p-6 text-center"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#075E54]" />
        <h2 className="mt-3 font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
          Message Received
        </h2>
        <p className="mt-1.5 text-sm text-[#17172D]/85">
          Your inquiry has been logged under reference{" "}
          <code className="rounded border border-[#17172D]/30 bg-white px-2 py-0.5 font-mono text-xs font-bold">
            {successRef}
          </code>
          . We aim to respond within 2–3 business days.
        </p>
        <button
          type="button"
          onClick={() => setSuccessRef(null)}
          className="neo-btn mt-4 rounded-xl bg-white px-4 py-2 text-xs text-[#17172D]"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4 rounded-2xl border-2 border-[#17172D] bg-[#FFF9EC] p-5 sm:p-6"
    >
      <h2 className="font-[var(--font-display)] text-xl font-extrabold text-[#17172D]">
        Send Us a Message
      </h2>

      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave blank</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-extrabold text-[#17172D]">
            Inquiry Topic
          </span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
          >
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-extrabold text-[#17172D]">
            Your Name
          </span>
          <input
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-extrabold text-[#17172D]">
            Reply Email Address
          </span>
          <input
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
          />
        </label>

        <label className="block">
          <span className="text-xs font-extrabold text-[#17172D]">
            Related Page / Channel Post URL (Optional)
          </span>
          <input
            type="text"
            maxLength={300}
            value={referenceUrl}
            onChange={(e) => setReferenceUrl(e.target.value)}
            placeholder="https://www.whatsappsoundstickers.com/..."
            className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-extrabold text-[#17172D]">Subject</span>
        <input
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Brief summary of your question or request"
          className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
        />
      </label>

      <label className="block">
        <span className="text-xs font-extrabold text-[#17172D]">
          Message Details
        </span>
        <textarea
          required
          rows={5}
          minLength={20}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Include browser/device model for bug reports, or exact copyrighted work details for takedown notices."
          className="mt-1 w-full rounded-xl border-2 border-[#17172D] bg-white px-3 py-2.5 text-sm font-semibold text-[#17172D]"
        />
      </label>

      <label className="flex items-start gap-2.5 rounded-xl border-2 border-[#17172D]/30 bg-white p-3 text-xs font-semibold text-[#17172D]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#3155E8]"
        />
        <span>
          I agree that the information submitted here may be stored temporarily
          solely to review and reply to my inquiry in accordance with the{" "}
          <Link href="/privacy-policy" className="text-[#3155E8] underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border-2 border-[#17172D] bg-[#F45C9A]/20 p-3 text-xs font-bold text-[#17172D]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F45C9A]" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#17172D]/70">
          Typical response window: 2–3 business days.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyDraft()}
            className="neo-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs text-[#17172D]"
          >
            {copiedDraft ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#075E54]" />
                Copied Draft
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Message Text
              </>
            )}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="neo-btn inline-flex items-center gap-2 rounded-xl bg-[#FFD43B] px-5 py-2.5 text-sm text-[#17172D]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
