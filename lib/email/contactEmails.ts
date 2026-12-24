// HTML emails for the contact form, styled like the site: petal pink,
// deep violet borders, magenta accent. Tables and inline styles so mail apps render them.

export interface ContactDetails {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
  role?: string;
  linkedin?: string;
}

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const INK = "#231b3e";
const BLOOM = "#b8286a";
const BLUSH = "#fff4f0";
const SANS = "Arial, Helvetica, sans-serif";
const MONO = "'Courier New', Courier, monospace";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

function detailRows(d: ContactDetails): [string, string][] {
  const rows: [string, string | undefined][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company],
    ["Role", d.role],
    ["LinkedIn", d.linkedin],
    ["Subject", d.subject],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1]?.trim()));
}

function table(d: ContactDetails): string {
  const cell = `padding:10px 12px;border:2px solid ${INK};vertical-align:top;word-break:break-word;`;
  const rows = detailRows(d)
    .map(([label, value]) => {
      const safe = escapeHtml(value);
      const shown =
        label === "Email"
          ? `<a href="mailto:${safe}" style="color:${BLOOM};font-weight:bold;">${safe}</a>`
          : safe;
      return `<tr><td width="96" style="${cell}background:${BLUSH};font-family:${MONO};font-size:12px;font-weight:bold;">${label}</td><td style="${cell}font-size:14px;">${shown}</td></tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows}</table>`;
}

function messageBlock(message: string): string {
  return `<p style="margin:24px 0 8px;font-family:${MONO};font-size:12px;font-weight:bold;">Message</p><div style="border:2px solid ${INK};border-left:8px solid ${BLOOM};background:${BLUSH};padding:16px;font-size:14px;line-height:1.6;word-break:break-word;">${escapeHtml(message).replace(/\r?\n/g, "<br>")}</div>`;
}

function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:24px 8px 0 0;padding:12px 18px;background:${BLOOM};color:#ffffff;border:2px solid ${INK};border-right-width:5px;border-bottom-width:5px;font-size:13px;font-weight:bold;text-decoration:none;">${label}</a>`;
}

function layout(kicker: string, title: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${BLUSH};font-family:${SANS};color:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BLUSH};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fffcfa;border:2px solid ${INK};border-right-width:8px;border-bottom-width:8px;">
<tr><td style="padding:20px 24px;background:${INK};border-bottom:6px solid ${BLOOM};color:#ffffff;">
<div style="font-family:${MONO};font-size:12px;letter-spacing:2px;color:#fbb9d4;">${kicker}</div>
<div style="margin-top:6px;font-size:22px;font-weight:bold;">${title}</div>
</td></tr>
<tr><td style="padding:24px;">${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:2px solid ${INK};font-family:${MONO};font-size:11px;color:#555555;">${footer}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

const plain = (d: ContactDetails) =>
  `${detailRows(d).map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${d.message}`;

/** The copy that goes to Suryachalam. */
export function ownerEmail(d: ContactDetails, crmUrl?: string): EmailContent {
  const actions =
    button(`mailto:${d.email}?subject=${encodeURIComponent(`Re: ${d.subject}`)}`, "Reply") +
    (crmUrl ? button(crmUrl, "Open in CRM") : "");
  return {
    subject: oneLine(`New message from ${d.name}: ${d.subject}`),
    html: layout(
      "Portfolio contact form",
      "New message",
      table(d) + messageBlock(d.message) + actions,
      "Sent from suryachalam.vercel.app",
    ),
    text: `New message from your portfolio\n\n${plain(d)}`,
  };
}

/** The copy that goes to the person who filled in the form. */
export function senderEmail(d: ContactDetails): EmailContent {
  const greeting = `<p style="margin:0 0 20px;font-size:15px;line-height:1.6;">Hi ${escapeHtml(d.name)},<br>Thanks for writing. I have received your message about <strong>${escapeHtml(d.subject)}</strong> and will reply soon. Here is your copy.</p>`;
  return {
    subject: oneLine(`Your message to Suryachalam V M: ${d.subject}`),
    html: layout(
      "Suryachalam V M",
      "Message received",
      greeting + table(d) + messageBlock(d.message) + button("https://suryachalam.vercel.app", "Visit portfolio"),
      "You received this because this address was entered in the contact form. If that was not you, ignore this email.",
    ),
    text: `Hi ${d.name},\n\nThanks for writing. I have received your message and will reply soon.\n\n${plain(d)}\n\nSuryachalam V M`,
  };
}
