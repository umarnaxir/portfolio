import type { ContactInput } from './contact-schema';

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
};

export type SmtpConfigResult =
  | { ok: true; config: SmtpConfig }
  | { ok: false; error: string };

export const CONTACT_CONFIG_ERROR =
  'Contact email is not configured right now. Please email me directly from the address shown above.';

const TRUE_VALUES = new Set(['true', '1', 'yes', 'on']);
const FALSE_VALUES = new Set(['false', '0', 'no', 'off']);

export function parseSmtpSecure(value: string | undefined): boolean | null {
  if (!value) return null;

  const normalized = value.trim().toLowerCase();
  if (TRUE_VALUES.has(normalized)) return true;
  if (FALSE_VALUES.has(normalized)) return false;

  return null;
}

export function readSmtpConfig(env: NodeJS.ProcessEnv = process.env): SmtpConfigResult {
  const host = env.SMTP_HOST?.trim();
  const portRaw = env.SMTP_PORT?.trim();
  const port = Number(portRaw);
  const secure = parseSmtpSecure(env.SMTP_SECURE);
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS;

  if (
    !host ||
    !portRaw ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    secure === null ||
    !user ||
    !pass
  ) {
    return { ok: false, error: CONTACT_CONFIG_ERROR };
  }

  return { ok: true, config: { host, port, secure, user, pass } };
}

export function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export function buildContactEmail(values: ContactInput, recipient: string, sender: string) {
  const name = escapeHtml(values.name);
  const email = escapeHtml(values.email);
  const phone = values.phone ? escapeHtml(values.phone) : 'Not provided';
  const message = escapeHtml(values.message).replace(/\r?\n/g, '<br />');

  return {
    from: sender,
    to: recipient,
    replyTo: values.email,
    subject: 'New portfolio contact inquiry',
    text: [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Phone: ${values.phone || 'Not provided'}`,
      '',
      values.message,
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111111;">
        <p><strong>New portfolio contact inquiry</strong></p>
        <p><strong>Name:</strong> ${name}<br />
        <strong>Email:</strong> ${email}<br />
        <strong>Phone:</strong> ${phone}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      </div>
    `.trim(),
  };
}
