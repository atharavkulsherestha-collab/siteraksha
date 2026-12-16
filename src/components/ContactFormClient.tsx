"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg("Please fill in your name, email, and message.");
      return;
    }

    if (!consentChecked) {
      setErrorMsg(
        "Please accept the DPDP consent checkbox to acknowledge how we process your inquiry."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          consent: consentChecked,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to send message. Please try again.");
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
      setConsentChecked(false);
    } catch {
      setErrorMsg("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <div>
        <label htmlFor="contact-name" className="block text-xs font-semibold text-[#18181B]">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-xs font-semibold text-[#18181B]">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@gmail.com"
          className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#18181B]">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your website or subscription question..."
          className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
        />
      </div>

      <div className="flex items-start gap-2.5">
        <input
          id="dpdp-consent"
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => {
            setConsentChecked(e.target.checked);
            if (errorMsg) setErrorMsg(null);
          }}
          className="mt-1 h-4 w-4 rounded border-[#E4E4E7] accent-[#15803D]"
        />
        <label htmlFor="dpdp-consent" className="text-xs leading-relaxed text-[#52525B]">
          I consent to SiteRaksha processing my name, email, and message to respond to my inquiry
          in accordance with the{" "}
          <Link href="/privacy-policy" className="font-semibold text-[#1E3A8A] underline">
            Privacy Policy
          </Link>{" "}
          (Digital Personal Data Protection Act, 2023).
        </label>
      </div>

      {errorMsg && (
        <p
          className="rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
          role="alert"
        >
          {errorMsg}
        </p>
      )}

      {submitted && (
        <p
          className="rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#14532D]"
          role="status"
        >
          Thank you. Your inquiry has been recorded. For urgent support, email
          creatorbridge17@gmail.com.
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#059669] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#065F46] disabled:opacity-60 cursor-pointer"
      >
        {submitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
