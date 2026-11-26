import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contactSchema,
  getContactFieldErrors,
} from '../lib/contact-schema.ts';
import {
  CONTACT_CONFIG_ERROR,
  buildContactEmail,
  escapeHtml,
  parseSmtpSecure,
  readSmtpConfig,
} from '../lib/contact-email.ts';

const validInput = {
  name: '  Umar Nazir  ',
  email: '  visitor@example.com  ',
  phone: '',
  message: '  Hello, I would like to discuss a new project with you.  ',
};

test('contact schema trims values and accepts a valid message', () => {
  const result = contactSchema.safeParse(validInput);

  assert.equal(result.success, true);
  if (!result.success) return;

  assert.deepEqual(result.data, {
    name: 'Umar Nazir',
    email: 'visitor@example.com',
    phone: '',
    message: 'Hello, I would like to discuss a new project with you.',
  });
});

test('contact schema rejects invalid, empty, oversized, and extra fields', () => {
  const invalid = contactSchema.safeParse({
    ...validInput,
    email: 'not-an-email',
    name: 'A',
    phone: 'abc',
    message: 'too short',
    budget: '$5k',
  });

  assert.equal(invalid.success, false);
  if (invalid.success) return;

  const errors = getContactFieldErrors(invalid.error);
  assert.ok(errors.name);
  assert.ok(errors.email);
  assert.ok(errors.phone);
  assert.ok(errors.message);
});

test('parseSmtpSecure treats the value as a boolean, never always true', () => {
  assert.equal(parseSmtpSecure('true'), true);
  assert.equal(parseSmtpSecure(' TRUE '), true);
  assert.equal(parseSmtpSecure('1'), true);
  assert.equal(parseSmtpSecure('yes'), true);
  assert.equal(parseSmtpSecure('false'), false);
  assert.equal(parseSmtpSecure('0'), false);
  assert.equal(parseSmtpSecure('no'), false);
  assert.equal(parseSmtpSecure('sometimes'), null);
  assert.equal(parseSmtpSecure(undefined), null);
});

test('readSmtpConfig validates all SMTP settings without leaking the password', () => {
  const ok = readSmtpConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'sender@example.com',
    SMTP_PASS: 'super-secret',
  });

  assert.equal(ok.ok, true);
  if (!ok.ok) return;
  assert.equal(ok.config.port, 587);
  assert.equal(ok.config.secure, false);
  assert.equal(ok.config.pass, 'super-secret');

  const missingPass = readSmtpConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'sender@example.com',
  });

  assert.equal(missingPass.ok, false);
  if (missingPass.ok) return;
  assert.equal(missingPass.error, CONTACT_CONFIG_ERROR);
  assert.equal(missingPass.error.includes('super-secret'), false);

  const invalidPort = readSmtpConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: 'not-a-port',
    SMTP_SECURE: 'true',
    SMTP_USER: 'sender@example.com',
    SMTP_PASS: 'super-secret',
  });
  assert.equal(invalidPort.ok, false);
});

test('escapeHtml neutralizes HTML-significant characters', () => {
  assert.equal(
    escapeHtml(`<script>alert("x")</script> & 'y'`),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;'
  );
});

test('built email uses the sender as from, visitor as replyTo, and escapes HTML', () => {
  const parsed = contactSchema.parse({
    ...validInput,
    message: 'Please <script>alert(1)</script> review the brief.',
  });
  const mail = buildContactEmail(parsed, 'inbox@example.com', 'sender@example.com');

  assert.equal(mail.from, 'sender@example.com');
  assert.equal(mail.to, 'inbox@example.com');
  assert.equal(mail.replyTo, 'visitor@example.com');
  assert.match(mail.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.text, /<script>alert\(1\)<\/script>/);
});
