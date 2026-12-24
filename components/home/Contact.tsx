"use client";

import { useState, type FormEvent } from "react";
import Footer from "@/components/layout/Footer";
import PixelScene from "@/components/world/PixelScene";

const EMAIL = "suryachalam18@gmail.com";
const EMPTY = { name: "", email: "", subject: "", message: "", company: "", role: "", linkedin: "", hp_field: "" };
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form, string>>;

function check(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter an email address like you@example.com.";
  if (!form.subject.trim()) errors.subject = "Enter a subject.";
  if (form.message.trim().length < 20) errors.message = "Write at least 20 characters.";
  return errors;
}

export default function Contact() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [copySent, setCopySent] = useState(false);
  const [copied, setCopied] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = check(form);
    setErrors(found);
    setFailure("");
    const first = Object.keys(found)[0];
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCopySent(Boolean(data.confirmationSent));
      setForm(EMPTY);
      setStatus("sent");
    } catch (error) {
      setStatus("idle");
      setFailure((error instanceof Error && error.message) || `Your message didn't send. Try again, or email ${EMAIL}.`);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const field = (name: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { long?: boolean } = {}) => {
    const { long, ...rest } = props;
    const shared = {
      id: `contact-${name}`,
      name,
      value: form[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [name]: e.target.value });
        if (errors[name]) setErrors({ ...errors, [name]: undefined });
      },
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
      className: "px-field",
    };
    return (
      <div>
        <label htmlFor={shared.id} className="mb-1 block font-semibold">{label}</label>
        {long ? <textarea rows={5} {...shared} /> : <input type="text" {...rest} {...shared} />}
        {errors[name] && <p id={`contact-${name}-error`} className="mt-1 text-sm font-semibold text-bloom">{errors[name]}</p>}
      </div>
    );
  };

  return (
    <section id="contact" className="relative flex min-h-screen flex-col justify-between overflow-hidden">
      <PixelScene time="dusk" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-32 sm:px-8 md:grid-cols-[1fr_1.05fr] md:pb-28">
        <div className="text-white">
          <h2 className="font-pixel text-7xl leading-[0.85] [text-shadow:4px_4px_0_#231b3e] sm:text-8xl md:text-9xl">Say hello</h2>
          <div className="px-box mt-5 max-w-md bg-ink p-4 sm:p-5">
          <p className="text-lg font-medium">
            I&apos;m open to internships from March to May 2027, freelance work and collaborations. Every message reaches my inbox.
          </p>
          <p className="mt-3 flex flex-col items-start gap-1 font-medium">
            <a className="underline underline-offset-4" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a className="underline underline-offset-4" href="tel:+919844588551">+91 98445 88551</a>
          </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copyEmail} className="px-btn" aria-live="polite">{copied ? "Email copied" : "Copy my email"}</button>
            <a href="https://linkedin.com/in/suryachalam" target="_blank" rel="noopener noreferrer" className="px-btn">LinkedIn</a>
            <a href="https://github.com/sgk18" target="_blank" rel="noopener noreferrer" className="px-btn">GitHub</a>
          </div>
        </div>
        <div className="px-box self-start bg-card p-5 text-ink sm:p-7">
          {status === "sent" ? (
            <div role="status" className="flex flex-col items-center gap-4 py-10 text-center">
              <span aria-hidden="true" className="sprite" style={{ "--w": 96, "--h": 96, "--n": 6, backgroundImage: "url(/sprites/message_sent_sheet.png)" } as React.CSSProperties} />
              <h3 className="font-pixel text-4xl">Message sent</h3>
              <p className="max-w-sm text-soft">
                Thanks for writing. {copySent ? "I've emailed you a copy, and I'll" : "I'll"} reply soon.
              </p>
              <button type="button" className="px-btn" onClick={() => setStatus("idle")}>Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div aria-hidden="true" className="absolute h-0 overflow-hidden opacity-0">
                <label htmlFor="hp_field">Leave this empty</label>
                <input id="hp_field" name="hp_field" tabIndex={-1} autoComplete="off" value={form.hp_field} onChange={(e) => setForm({ ...form, hp_field: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "Name", { autoComplete: "name" })}
                {field("email", "Email", { type: "email", autoComplete: "email" })}
              </div>
              {field("subject", "Subject")}
              {field("message", "Message", { long: true })}
              <details>
                <summary className="cursor-pointer font-semibold text-soft">Add company, role or LinkedIn (optional)</summary>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {field("company", "Company", { autoComplete: "organization" })}
                  {field("role", "Your role", { autoComplete: "organization-title" })}
                  {field("linkedin", "LinkedIn URL", { type: "url" })}
                </div>
              </details>
              {failure && <p role="alert" className="border-2 border-bloom bg-petal p-3 font-medium">{failure}</p>}
              <button type="submit" disabled={status === "sending"} className="px-btn px-btn-main">
                {status === "sending" ? "Sending" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="relative"><Footer /></div>
    </section>
  );
}
