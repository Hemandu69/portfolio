"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { contactEasterEggs, contactAside } from "@/data/portfolio";
import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";
import RevealText from "@/components/motion/RevealText";
import Magnetic from "@/components/motion/Magnetic";
import { DUR, EASE, STAGGER } from "@/lib/motion";

/** Fields arrive one after another rather than as a single block. */
const fieldGroup: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER.loose, delayChildren: 0.15 } },
};

const fieldItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DUR.base, ease: EASE.out },
  },
};

type Status = "idle" | "sending" | "sent" | "error";

const nameEmptyPool = [
  "Your name is required. I need someone to blame when this email gets interesting.",
  "I need a name. Preferably yours.",
  "Your name is required. Telepathy is still in beta.",
];

function getNameValidationError(name: string): string | null {
  const trimmed = name.trim();

  // 1. Empty name
  if (!name) {
    const randomIdx = Math.floor(Math.random() * nameEmptyPool.length);
    return nameEmptyPool[randomIdx];
  }

  // 2. Only whitespace
  if (name.length > 0 && !trimmed) {
    return "That's technically a name-shaped amount of whitespace.";
  }

  // 3. Too short (single character)
  if (trimmed.length < 2) {
    return "That's suspiciously short. Even your Wi-Fi password has more commitment.";
  }

  // 4. Check if name contains only numbers or special punctuation without letters
  // Supports international letters, spaces, hyphens, apostrophes
  const hasLetters = /\p{L}/u.test(trimmed);
  if (!hasLetters) {
    return "Let's keep the identity crisis out of the name field.";
  }

  return null;
}

const emailEmptyPool = [
  "Your email is required. Unfortunately, telepathy isn't supported yet.",
  "Nice try. That's a username wearing an email costume.",
  "Your email forgot where it lives.",
];

function getEmailValidationError(email: string): string | null {
  const trimmed = email.trim();

  // 1. Empty email
  if (!email) {
    const randomIdx = Math.floor(Math.random() * emailEmptyPool.length);
    return emailEmptyPool[randomIdx];
  }

  // 2. Only spaces
  if (!trimmed) {
    return "Your email is required. Unfortunately, telepathy isn't supported yet.";
  }

  // 3. Spaces in the email
  if (/\s/.test(email)) {
    return "The space has entered the chat. Please remove it.";
  }

  // 4. Consecutive dots
  if (/\.\./.test(trimmed)) {
    return "Two dots? Your email is trying to start a new paragraph.";
  }

  // 5. Missing @
  if (!trimmed.includes("@")) {
    return "That email is missing an @. Even emails need directions.";
  }

  const parts = trimmed.split("@");
  if (parts.length > 2) {
    return "Nice try. That's a username wearing an email costume.";
  }

  const [localPart, domainPart] = parts;

  // Local part empty (e.g. "@gmail.com")
  if (!localPart) {
    return "Nice try. That's a username wearing an email costume.";
  }

  // 6. Missing domain after @ (e.g. "hello@")
  if (!domainPart) {
    return "Your email forgot where it lives.";
  }

  // Domain missing a dot (e.g. "hello@gmail")
  if (!domainPart.includes(".")) {
    return "Your email forgot where it lives.";
  }

  const domainSubparts = domainPart.split(".");
  const tld = domainSubparts[domainSubparts.length - 1];

  // 7. Domain extension too short / incomplete (e.g. "hello@gmail.c")
  if (!tld || tld.length < 2) {
    return "That's a little too short to be an email address.";
  }

  // 8. General RFC standard email regex check
  const standardEmailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z0-9-]{2,}$/;
  if (!standardEmailRegex.test(trimmed)) {
    return "That email looks suspiciously unfinished.";
  }

  return null;
}

const VALID_SHORT_MESSAGES = new Set([
  "hi",
  "hey",
  "hello",
  "yo",
  "sup",
  "ok",
  "okay",
  "yes",
  "no",
  "thanks",
  "thx",
  "bye",
]);

const messageEmptyPool = [
  "You came all the way here and brought no message?",
  "Your message has entered witness protection.",
  "Your message seems to have mysteriously disappeared.",
];

const messageShortPool = [
  "That's barely a message. Give me at least 5 characters to work with.",
  "Is this a message or a trailer? Give me a little more.",
  "That's it? I was emotionally prepared for at least one more sentence.",
  "Please provide slightly more evidence that you meant to contact me.",
  "You've given me fewer than 5 characters. I'm going to need a little more evidence.",
];

function getMessageValidationError(message: string): string | null {
  const trimmed = message.trim();

  // 1. Empty message
  if (!message) {
    const randomIdx = Math.floor(Math.random() * messageEmptyPool.length);
    return messageEmptyPool[randomIdx];
  }

  // 2. Only whitespace
  if (message.length > 0 && !trimmed) {
    return "That's a lot of whitespace for someone with so much to say.";
  }

  // 3. Valid short message exception check (trimmed, case-insensitive)
  const normalized = trimmed.toLowerCase();
  if (VALID_SHORT_MESSAGES.has(normalized)) {
    return null;
  }

  // 4. Too short (< 5 characters for non-exception messages)
  if (trimmed.length < 5) {
    const randomIdx = Math.floor(Math.random() * messageShortPool.length);
    return messageShortPool[randomIdx];
  }

  return null;
}

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<{
    name: string | null;
    email: string | null;
    message: string | null;
  }>({ name: null, email: null, message: null });
  const [msgIdx, setMsgIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    // Client-safe random starting index to prevent SSR hydration mismatch
    setMsgIdx(Math.floor(Math.random() * contactEasterEggs.length));

    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % contactEasterEggs.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;

    // Validate all fields before sending
    const nameErr = getNameValidationError(form.name);
    const emailErr = getEmailValidationError(form.email);
    const messageErr = getMessageValidationError(form.message);

    if (nameErr || emailErr || messageErr) {
      setErrors({
        name: nameErr,
        email: emailErr,
        message: messageErr,
      });
      return;
    }
    setErrors({ name: null, email: null, message: null });

    setStatus("sending");
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
        "https://portfolio.hemandu.com";
      const endpoint = `${baseUrl}/api/contact`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || (data && data.success === false)) {
        throw new Error(data?.message || "Failed to deliver message");
      }

      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="relative bg-black px-6 py-28 sm:px-10 md:px-16 md:py-40">
      <div className="mx-auto max-w-3xl">
        {/* by="word" on single-word lines, so each stays inline and the <br />
            still does the breaking — the trigger span must remain inline. */}
        <h2 className="font-display text-[15vw] italic leading-[0.88] text-paper sm:text-[9vw] md:text-[6vw]">
          <RevealText as="span" by="word" amount={0.5} pad={0.2} duration={DUR.slow}>
            Alright.
          </RevealText>
          <br />
          <EasterEggTrigger id="egg-contact-heading">
            <RevealText
              as="span"
              by="word"
              delay={0.14}
              amount={0.5}
              pad={0.2}
              duration={DUR.slow}
            >
              Your turn.
            </RevealText>
          </EasterEggTrigger>
        </h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: DUR.base, delay: 0.25, ease: EASE.out }}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-12"
        >
          <p className="max-w-md text-sm leading-relaxed text-mute md:text-base">
            Got a project? An idea? A suspiciously ambitious side project?
          </p>
          <p className="max-w-[13rem] font-mono text-[11px] italic leading-relaxed text-mute-dim sm:text-right">
            {contactAside}
          </p>
        </motion.div>

        <div className="mt-14 min-h-[300px]">
          <AnimatePresence mode="wait">
            {status !== "sent" ? (
              <motion.form
                key="form"
                noValidate
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                variants={fieldGroup}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                onSubmit={handleSubmit}
                className="flex flex-col gap-8"
              >
                <Field
                  label="Name"
                  value={form.name}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, name: v }));
                    if (errors.name) {
                      const err = getNameValidationError(v);
                      if (!err) setErrors((prev) => ({ ...prev, name: null }));
                    }
                  }}
                  onBlur={() => {
                    if (form.name) {
                      setErrors((prev) => ({
                        ...prev,
                        name: getNameValidationError(form.name),
                      }));
                    }
                  }}
                  error={errors.name}
                  required
                />
                <Field
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, email: v }));
                    if (errors.email) {
                      const err = getEmailValidationError(v);
                      if (!err) setErrors((prev) => ({ ...prev, email: null }));
                    }
                  }}
                  onBlur={() => {
                    if (form.email) {
                      setErrors((prev) => ({
                        ...prev,
                        email: getEmailValidationError(form.email),
                      }));
                    }
                  }}
                  error={errors.email}
                  required
                />
                <Field
                  label="Message"
                  textarea
                  value={form.message}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, message: v }));
                    if (errors.message) {
                      const err = getMessageValidationError(v);
                      if (!err) setErrors((prev) => ({ ...prev, message: null }));
                    }
                  }}
                  onBlur={() => {
                    if (form.message) {
                      setErrors((prev) => ({
                        ...prev,
                        message: getMessageValidationError(form.message),
                      }));
                    }
                  }}
                  error={errors.message}
                  required
                />

                <motion.div
                  variants={fieldItem}
                  className="mt-4 flex flex-wrap items-center gap-6"
                >
                  <Magnetic strength={0.3}>
                    <button
                      type="submit"
                      data-cursor="SAY HI"
                      disabled={status === "sending"}
                      className="group relative flex items-center gap-3 overflow-hidden border border-line-strong px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-paper transition-colors hover:border-lavender hover:text-lavender disabled:opacity-50"
                    >
                      {/* Fill wipes in from the left on hover. Transform-only. */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 origin-left scale-x-0 bg-lavender/10 transition-transform duration-500 ease-out group-hover:scale-x-100"
                      />
                      <span className="relative">
                        {status === "sending" ? "Sending…" : "Send it"}
                      </span>
                      <ArrowRight
                        size={14}
                        className="relative transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </Magnetic>
                  {status === "error" && (
                    <span className="font-mono text-xs text-rust">
                      Well, that went beautifully wrong. Your message is still here. Give it another shot.
                    </span>
                  )}
                </motion.div>

                <motion.div variants={fieldItem} className="min-h-[1.5rem] flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={msgIdx}
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5 }}
                      className="font-mono text-[11px] italic text-mute-dim"
                    >
                      {contactEasterEggs[msgIdx]}
                    </motion.p>
                  </AnimatePresence>
                </motion.div>
              </motion.form>
            ) : (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE.out }}
              >
                <RevealText
                  as="span"
                  by="char"
                  stagger={0.03}
                  duration={0.9}
                  amount={0.3}
                  pad={0.12}
                  className="font-display text-[11vw] italic text-lavender sm:text-[6.5vw] md:text-[4vw] leading-tight block"
                >
                  And… it’s gone.
                </RevealText>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DUR.base, delay: 0.55, ease: EASE.out }}
                  className="mt-4 max-w-md text-sm leading-relaxed text-mute md:text-base"
                >
                  Your message has successfully escaped into Hemandu&rsquo;s inbox. He&rsquo;s probably reading it right now, pretending he wasn&rsquo;t checking his inbox every five minutes.
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  onBlur,
  type = "text",
  textarea,
  required,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  error?: string | null;
}) {
  return (
    <motion.div variants={fieldItem} className="flex flex-col gap-1.5">
      <label
        className={`group relative flex flex-col gap-2 border-b pb-3 transition-colors ${
          error ? "border-rust" : "border-line focus-within:border-lavender"
        }`}
      >
        {/* The lavender rule draws in from the left as the field takes focus,
            instead of the border simply changing colour. */}
        {!error && (
          <span
            aria-hidden="true"
            className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-lavender transition-transform duration-500 ease-out group-focus-within:scale-x-100"
          />
        )}
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
            error ? "text-rust" : "text-mute-dim group-focus-within:text-lavender"
          }`}
        >
          {label}
        </span>
        {textarea ? (
          <textarea
            required={required}
            value={value}
            rows={2}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className="resize-none bg-transparent font-display text-xl text-paper outline-none placeholder:text-mute-dim md:text-2xl"
          />
        ) : (
          <input
            required={required}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className="bg-transparent font-display text-xl text-paper outline-none placeholder:text-mute-dim md:text-2xl"
          />
        )}
      </label>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="font-mono text-xs text-rust"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
