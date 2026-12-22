"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";

const TOPICS = [
  "General question",
  "Style Scanner feedback",
  "Image Color Extractor feedback",
  "Bug report",
  "Feature request",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    const subject = encodeURIComponent(`[HueFont] ${topic} — ${name.trim()}`);
    const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`);
    window.location.href = `mailto:info@huefont.in?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-black bg-white p-8 sm:p-10">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-black text-white">
          <Check size={20} aria-hidden />
        </span>
        <h2 className="display mt-5 text-2xl sm:text-3xl">Message prepared</h2>
        <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-graphite">
          Thanks, {name}. Your note about <span className="font-medium text-black">{topic}</span> is ready—you can edit it or send another note anytime.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage("");
          }}
          className="btn-accent mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-black bg-white p-7 sm:p-10">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-black">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-2 h-11 w-full rounded-xl border border-black/25 bg-white px-3.5 text-base outline-none transition-colors focus:border-black"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-black">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 h-11 w-full rounded-xl border border-black/25 bg-white px-3.5 text-base outline-none transition-colors focus:border-black"
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-topic" className="block text-sm font-medium text-black">
          Topic
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-black/25 bg-white px-3.5 text-base outline-none transition-colors focus:border-black"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-message" className="block text-sm font-medium text-black">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about the site, image workflow, or feature you have in mind..."
          className="mt-2 w-full rounded-xl border border-black/25 bg-white p-3.5 text-base outline-none transition-colors focus:border-black"
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-black">
          {error}
        </p>
      )}

      <div className="mt-6">
        <button
          type="submit"
          className="btn-accent group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
        >
          <span>Send message</span>
          <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </form>
  );
}
