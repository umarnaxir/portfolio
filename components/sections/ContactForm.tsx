'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import { PillButton } from '../ui/PillButton';
import { LogoMark } from '../ui/Icons';
import { personalInfo } from '@/data/personal';
import {
  contactLimits,
  contactSchema,
  emptyContactForm,
  getContactFieldErrors,
  type ContactField,
  type ContactFieldErrors,
  type ContactInput,
} from '@/lib/contact-schema';

const DirectChannels = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  border-radius: ${({ theme }) => theme.radii.control};
  background: ${({ theme }) => theme.colors.surface};
  font-size: ${({ theme }) => theme.fontSizes.xs};

  a {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.accent};
    text-decoration: underline;

    &:hover {
      color: ${({ theme }) => theme.colors.accentTo};
    }
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;

  @media (min-width: 640px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;

  label {
    font-size: ${({ theme }) => theme.fontSizes.xs};
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.025em;
    color: rgba(17, 17, 17, 0.5);
  }

  input,
  textarea {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid ${({ theme }) => theme.colors.line};
    background: rgba(241, 240, 238, 0.5);
    border-radius: ${({ theme }) => theme.radii.control};
    padding: 0.75rem 1rem;
    font-size: ${({ theme }) => theme.fontSizes.sm};
    outline: none;
    font-family: inherit;
    color: ${({ theme }) => theme.colors.foreground};
    transition: border-color 0.2s ease, background 0.2s ease;

    @media (max-width: 767px) {
      padding: 0.65rem 0.875rem;
      font-size: 16px;
    }

    &:focus {
      border-color: rgba(17, 17, 17, 0.3);
      background: #ffffff;
    }

    &[aria-invalid='true'] {
      border-color: #d32f2f;
    }

    &:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  }

  textarea {
    resize: none;
  }
`;

const BottomRow = styled.div`
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;

  .note {
    font-size: ${({ theme }) => theme.fontSizes.xs};
    color: rgba(17, 17, 17, 0.45);
  }

  @media (max-width: 639px) {
    flex-direction: column;
    align-items: stretch;

    button {
      width: 100%;
    }
  }
`;

const FieldError = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: #d32f2f;
`;

const ErrorMsg = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: #d32f2f;
`;

const SuccessView = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-block: 2rem;
  gap: 1rem;

  .badge {
    width: 3.5rem;
    height: 3.5rem;
    display: grid;
    place-items: center;
    border-radius: ${({ theme }) => theme.radii.pill};
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.accentFrom};
    font-size: 1.5rem;
  }

  h2 {
    font-size: ${({ theme }) => theme.fontSizes['2xl']};
    font-weight: 600;
    color: #111111;
  }

  p {
    max-width: 36ch;
    font-size: ${({ theme }) => theme.fontSizes.sm};
    color: rgba(17, 17, 17, 0.6);
    line-height: 1.5;
  }
`;

type ApiResponse = {
  error?: string;
  fieldErrors?: ContactFieldErrors;
};

type ContactFormProps = {
  idPrefix?: string;
  resetLabel?: string;
  onReset?: () => void;
};

export function ContactForm({
  idPrefix = 'contact',
  resetLabel = 'Send another inquiry',
  onReset,
}: ContactFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitted, setSubmitted] = useState<Pick<ContactInput, 'name' | 'email'>>({
    name: '',
    email: '',
  });
  const [formData, setFormData] = useState<ContactInput>({ ...emptyContactForm });

  const fieldId = (field: string) => `${idPrefix}-${field}`;
  const errorId = (field: string) => `${fieldId(field)}-error`;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = e.target.name as ContactField;
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setFieldErrors({});

    const parsed = contactSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(getContactFieldErrors(parsed.error));
      setError('Please fix the highlighted fields and try again.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as ApiResponse;

      if (!res.ok) {
        if (json.fieldErrors) setFieldErrors(json.fieldErrors);
        throw new Error(
          json.error || 'Your message could not be sent. Please try again or email me directly.'
        );
      }

      setSubmitted({ name: parsed.data.name, email: parsed.data.email });
      setFormData({ ...emptyContactForm });
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please email directly.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (onReset) {
      onReset();
      window.setTimeout(() => {
        setSuccess(false);
        setError(null);
        setFieldErrors({});
        setSubmitted({ name: '', email: '' });
        setFormData({ ...emptyContactForm });
      }, 300);
      return;
    }

    setSuccess(false);
    setError(null);
    setFieldErrors({});
    setSubmitted({ name: '', email: '' });
    setFormData({ ...emptyContactForm });
  };

  if (success) {
    return (
      <SuccessView>
        <div className="badge">
          <LogoMark size="1.75rem" color="#cf8047" />
        </div>
        <h2>Inquiry Sent</h2>
        <p>
          Thank you for reaching out, <strong>{submitted.name}</strong>. I have received your message and will reply to <strong>{submitted.email}</strong> within one business day.
        </p>
        <PillButton variant="dark" onClick={handleReset}>
          {resetLabel}
        </PillButton>
      </SuccessView>
    );
  }

  return (
    <>
      <DirectChannels>
        <span>Direct: </span>
        <a href={personalInfo.socials.email}>{personalInfo.email}</a>
        <span>•</span>
        <a href={personalInfo.socials.phone}>{personalInfo.phone}</a>
      </DirectChannels>

      <Form onSubmit={handleSubmit} noValidate>
        <FieldGrid>
          <Field>
            <label htmlFor={fieldId('name')}>Your Name *</label>
            <input
              type="text"
              id={fieldId('name')}
              name="name"
              required
              maxLength={contactLimits.name.max}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? errorId('name') : undefined}
              placeholder="e.g. Alex Johnson"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.name && (
              <FieldError id={errorId('name')} role="alert">
                {fieldErrors.name}
              </FieldError>
            )}
          </Field>

          <Field>
            <label htmlFor={fieldId('email')}>Email Address *</label>
            <input
              type="email"
              id={fieldId('email')}
              name="email"
              required
              maxLength={contactLimits.email.max}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? errorId('email') : undefined}
              placeholder="you@company.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.email && (
              <FieldError id={errorId('email')} role="alert">
                {fieldErrors.email}
              </FieldError>
            )}
          </Field>
        </FieldGrid>

        <Field>
          <label htmlFor={fieldId('phone')}>Phone / WhatsApp (optional)</label>
          <input
            type="tel"
            id={fieldId('phone')}
            name="phone"
            maxLength={contactLimits.phone.max}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? errorId('phone') : undefined}
            placeholder="+1 (555) 000-0000"
            value={formData.phone}
            onChange={handleChange}
            disabled={loading}
          />
          {fieldErrors.phone && (
            <FieldError id={errorId('phone')} role="alert">
              {fieldErrors.phone}
            </FieldError>
          )}
        </Field>

        <Field>
          <label htmlFor={fieldId('message')}>Message *</label>
          <textarea
            id={fieldId('message')}
            name="message"
            rows={4}
            required
            maxLength={contactLimits.message.max}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? errorId('message') : undefined}
            placeholder="Tell me about what you're building, key features, and target launch timeline..."
            value={formData.message}
            onChange={handleChange}
            disabled={loading}
          />
          {fieldErrors.message && (
            <FieldError id={errorId('message')} role="alert">
              {fieldErrors.message}
            </FieldError>
          )}
        </Field>

        {error && (
          <ErrorMsg role="alert" aria-live="polite">
            {error}
          </ErrorMsg>
        )}

        <BottomRow>
          <span className="note">I reply personally within 24 hours.</span>
          <PillButton variant="dark" arrow="up-right" type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Inquiry'}
          </PillButton>
        </BottomRow>
      </Form>
    </>
  );
}
