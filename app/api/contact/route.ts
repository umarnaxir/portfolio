import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { personalInfo } from '@/data/personal';
import { contactSchema, getContactFieldErrors } from '@/lib/contact-schema';
import { buildContactEmail, readSmtpConfig } from '@/lib/contact-email';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body. Please try again.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check the highlighted fields and try again.',
        fieldErrors: getContactFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const configResult = readSmtpConfig();
  if (!configResult.ok) {
    return NextResponse.json({ error: configResult.error }, { status: 503 });
  }

  try {
    const { config } = configResult;
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    });

    await transporter.sendMail(buildContactEmail(parsed.data, personalInfo.email, config.user));

    return NextResponse.json({
      success: true,
      message: 'Thank you. Your message has been sent and I will reply within one business day.',
    });
  } catch {
    console.error('[Contact API] Email delivery failed.');
    return NextResponse.json(
      {
        error: 'Your message could not be sent right now. Please try again or email me directly.',
      },
      { status: 502 }
    );
  }
}
