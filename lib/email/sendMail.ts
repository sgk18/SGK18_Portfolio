import nodemailer from "nodemailer";
import { Resend } from "resend";

export const OWNER_EMAIL = "suryachalam18@gmail.com";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

async function viaGmail(mail: Mail): Promise<string> {
  const user = process.env.GMAIL_USER || OWNER_EMAIL;
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD },
  });
  const info = await transport.sendMail({ ...mail, from: { name: "Suryachalam V M", address: user } });
  return info.messageId;
}

// Resend's test sender (onboarding@resend.dev) only delivers to the account
// owner. Other recipients need a verified domain in RESEND_FROM_EMAIL.
async function viaResend(mail: Mail): Promise<string> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    ...mail,
    from: process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
  });
  if (error || !data) throw new Error(error?.message || "Resend returned no data");
  return data.id;
}

/**
 * Sends one email and returns its id. Tries the preferred provider first and
 * the other one if it fails. Throws if neither is configured or both fail.
 */
export async function sendMail(mail: Mail, prefer: "gmail" | "resend"): Promise<string> {
  const providers = [
    { name: "gmail", ready: Boolean(process.env.GMAIL_APP_PASSWORD), send: viaGmail },
    { name: "resend", ready: Boolean(process.env.RESEND_API_KEY), send: viaResend },
  ]
    .filter((p) => p.ready)
    .sort((a, b) => Number(b.name === prefer) - Number(a.name === prefer));

  let lastError: unknown = new Error("No email provider is configured");
  for (const provider of providers) {
    try {
      return await provider.send(mail);
    } catch (err) {
      console.error(`Email via ${provider.name} failed:`, err);
      lastError = err;
    }
  }
  throw lastError;
}
