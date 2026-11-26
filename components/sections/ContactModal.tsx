'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useScroll } from '../providers/SmoothScrollProvider';
import { PillButton } from '../ui/PillButton';
import { CloseIcon, LogoMark } from '../ui/Icons';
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

const Backdrop = styled.div<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 110;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 1rem;
  background: rgba(17, 17, 17, 0.4);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.35s ease;

  @media (min-width: 640px) {
    align-items: center;
  }
`;

const ModalPanel = styled.div<{ $open: boolean }>`
  position: relative;
  width: 100%;
  max-width: 36rem;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: ${({ theme }) => theme.radii.card};
  background: #ffffff;
  padding: 1.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  border: 1px solid ${({ theme }) => theme.colors.line};
  transform: translateY(${({ $open }) => ($open ? '0' : '28px')});
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: 640px) {
    padding: 2.25rem;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  right: 1rem;
  top: 1rem;
  width: 2.25rem;
  height: 2.25rem;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  color: rgba(17, 17, 17, 0.6);
  transition: background 0.2s ease, color 0.2s ease;
  font-size: 1rem;

  &:hover {
    background: ${({ theme }) => theme.colors.surface2};
    color: #111111;
  }
`;

const HeadingBlock = styled.div`
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;

  .modal-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: ${({ theme }) => theme.fontSizes.sm};
    font-weight: 500;
    color: rgba(17, 17, 17, 0.6);

    .dot {
      width: 0.375rem;
      height: 0.375rem;
      border-radius: ${({ theme }) => theme.radii.pill};
      background: ${({ theme }) => theme.colors.accent};
    }
  }

  h2 {
    font-size: ${({ theme }) => theme.fontSizes['2xl']};
    font-weight: 600;
    letter-spacing: -0.01em;
    color: #111111;

    @media (min-width: 640px) {
      font-size: ${({ theme }) => theme.fontSizes['3xl']};
    }
  }

  p {
    font-size: ${({ theme }) => theme.fontSizes.sm};
    color: rgba(17, 17, 17, 0.6);
  }
`;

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

export function ContactModal() {
  const { isModalOpen, closeModal } = useScroll();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitted, setSubmitted] = useState<Pick<ContactInput, 'name' | 'email'>>({
    name: '',
    email: '',
  });
  const [formData, setFormData] = useState<ContactInput>({ ...emptyContactForm });

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isModalOpen) {
        closeModal();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeModal]);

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
    closeModal();
    setTimeout(() => {
      setSuccess(false);
      setError(null);
      setFieldErrors({});
      setSubmitted({ name: '', email: '' });
      setFormData({ ...emptyContactForm });
    }, 300);
  };

  return (
    <Backdrop $open={isModalOpen} onClick={closeModal} role="dialog" aria-modal="true" aria-label="Project Inquiry Modal">
      <ModalPanel $open={isModalOpen} onClick={(e) => e.stopPropagation()}>
        <CloseButton type="button" onClick={closeModal} aria-label="Close modal">
          <CloseIcon size="1em" />
        </CloseButton>

        {!success ? (
          <div>
            <HeadingBlock>
              <div className="modal-eyebrow">
                <span className="dot" />
                <span>Start a Project</span>
              </div>
              <h2>Let&apos;s build something exceptional.</h2>
              <p>Tell me about your project goals, technical requirements, and timeline.</p>
            </HeadingBlock>

            <DirectChannels>
              <span>Direct: </span>
              <a href={personalInfo.socials.email}>{personalInfo.email}</a>
              <span>•</span>
              <a href={personalInfo.socials.phone}>{personalInfo.phone}</a>
            </DirectChannels>

            <Form onSubmit={handleSubmit} noValidate>
              <FieldGrid>
                <Field>
                  <label htmlFor="field-name">Your Name *</label>
                  <input
                    type="text"
                    id="field-name"
                    name="name"
                    required
                    maxLength={contactLimits.name.max}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'field-name-error' : undefined}
                    placeholder="e.g. Alex Johnson"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  {fieldErrors.name && (
                    <FieldError id="field-name-error" role="alert">
                      {fieldErrors.name}
                    </FieldError>
                  )}
                </Field>

                <Field>
                  <label htmlFor="field-email">Email Address *</label>
                  <input
                    type="email"
                    id="field-email"
                    name="email"
                    required
                    maxLength={contactLimits.email.max}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'field-email-error' : undefined}
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  {fieldErrors.email && (
                    <FieldError id="field-email-error" role="alert">
                      {fieldErrors.email}
                    </FieldError>
                  )}
                </Field>
              </FieldGrid>

              <Field>
                <label htmlFor="field-phone">Phone / WhatsApp (optional)</label>
                <input
                  type="tel"
                  id="field-phone"
                  name="phone"
                  maxLength={contactLimits.phone.max}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? 'field-phone-error' : undefined}
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={loading}
                />
                {fieldErrors.phone && (
                  <FieldError id="field-phone-error" role="alert">
                    {fieldErrors.phone}
                  </FieldError>
                )}
              </Field>

              <Field>
                <label htmlFor="field-message">Message *</label>
                <textarea
                  id="field-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={contactLimits.message.max}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'field-message-error' : undefined}
                  placeholder="Tell me about what you're building, key features, and target launch timeline..."
                  value={formData.message}
                  onChange={handleChange}
                  disabled={loading}
                />
                {fieldErrors.message && (
                  <FieldError id="field-message-error" role="alert">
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
          </div>
        ) : (
          <SuccessView>
            <div className="badge">
              <LogoMark size="1.75rem" color="#cf8047" />
            </div>
            <h2>Inquiry Sent</h2>
            <p>
              Thank you for reaching out, <strong>{submitted.name}</strong>. I have received your message and will reply to <strong>{submitted.email}</strong> within one business day.
            </p>
            <PillButton variant="dark" onClick={handleReset}>
              Close &amp; Return
            </PillButton>
          </SuccessView>
        )}
      </ModalPanel>
    </Backdrop>
  );
}
