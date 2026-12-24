import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db/db';
import { prisma } from '@/lib/db/prisma';
import { ownerEmail, senderEmail } from '@/lib/email/contactEmails';
import { OWNER_EMAIL, sendMail } from '@/lib/email/sendMail';

// In-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ipHash: string): boolean {
  const now = Date.now();
  const windowMs = 60_000; // 1 minute
  const maxRequests = 5;

  const entry = rateLimitMap.get(ipHash);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ipHash, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (entry.count >= maxRequests) {
    return true;
  }
  entry.count++;
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message, company, role, linkedin, hp_field } = body;

    // Honeypot: bots fill hidden fields; humans don't
    if (hp_field) {
      return Response.json({ success: true });
    }

    // IP-based rate limiting
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex');

    if (isRateLimited(ipHash)) {
      return Response.json(
        { error: 'Too many requests. Please wait a minute before trying again.' },
        { status: 429 }
      );
    }

    // Validation
    const optional = [company, role, linkedin].filter((v) => v !== undefined);
    if (![name, email, subject, message, ...optional].every((v) => typeof v === 'string')) {
      return Response.json({ error: 'Invalid input.' }, { status: 400 });
    }
    if (!name || !email || !subject || !message) {
      return Response.json({ error: 'All fields are required.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Invalid email address.' }, { status: 400 });
    }
    if (name.length > 100 || subject.length > 200 || message.length > 5000 || email.length > 254 ||
      optional.some((v) => v.length > 200)) {
      return Response.json({ error: 'Input exceeds maximum allowed length.' }, { status: 400 });
    }

    // Save to relational database (fail gracefully if DB is not configured)
    let contact: any = null;
    let conversation: any = null;
    let dbMessage: any = null;
    let saved = false;

    try {
      const record = await db.saveContactSubmission(
        name,
        email,
        subject,
        message,
        company,
        role,
        linkedin
      );
      contact = record.contact;
      conversation = record.conversation;
      dbMessage = record.message;
      saved = true;

      // Track analytics (best-effort)
      try {
        await db.trackVisit('/contact-submit', '', '', ipHash);
      } catch (visErr) {
        console.error('Track visit failed:', visErr);
      }
    } catch (dbErr) {
      console.error('DB save failed, continuing without DB:', dbErr);
      // Provide fallback placeholders so later code can still run
      const tsId = `tmp-${Date.now()}`;
      contact = { id: tsId, name, email };
      conversation = { id: `${tsId}-conv`, subject };
      dbMessage = { id: `${tsId}-msg` };
    }

    const details = { name, email, subject, message, company, role, linkedin };
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

    // 1. Copy to Suryachalam. Reply goes straight to the sender.
    let ownerNotified = false;
    try {
      await sendMail(
        {
          ...ownerEmail(details, saved ? `${appUrl}/admin/crm?id=${contact.id}` : undefined),
          to: OWNER_EMAIL,
          replyTo: email,
        },
        'resend'
      );
      ownerNotified = true;
    } catch (mailErr) {
      console.error('Owner notification failed:', mailErr);
    }

    // Neither stored nor delivered: say so, so the message is not lost silently.
    if (!saved && !ownerNotified) {
      return Response.json(
        { error: `Your message could not be sent. Please email ${OWNER_EMAIL} directly.` },
        { status: 502 }
      );
    }

    // 2. Copy to the sender
    let confirmationSent = false;
    try {
      const emailId = await sendMail(
        {
          ...senderEmail(details),
          to: email,
          replyTo: process.env.RESEND_INBOUND_EMAIL || OWNER_EMAIL,
        },
        'gmail'
      );
      confirmationSent = true;

      // Saved so inbound replies can be matched to this thread (best-effort)
      if (saved) {
        await prisma.message.update({
          where: { id: dbMessage.id },
          data: { emailMessageId: emailId },
        });
      }
    } catch (mailErr) {
      console.error('Sender confirmation failed:', mailErr);
    }

    return Response.json({ success: true, contactId: contact.id, confirmationSent });
  } catch (err) {
    console.error('Contact API error:', err);
    return Response.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
