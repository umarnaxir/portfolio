'use client';

import React from 'react';
import styled from 'styled-components';
import { Container } from '@/styles/primitives';
import { Eyebrow } from '../ui/Eyebrow';
import { ContactForm } from './ContactForm';

const ContactWrapper = styled.section`
  background: ${({ theme }) => theme.colors.background};
  padding-block: 2.5rem 3rem;

  @media (min-width: 1024px) {
    padding-block: 3rem 3.5rem;
  }

  @media (max-width: 767px) {
    padding-block: 1.75rem 2rem;
  }
`;

const ContactPanel = styled(Container)`
  padding-block: 2rem;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radii.card};
  background: #ffffff;

  @media (min-width: 640px) {
    padding-block: 2.25rem;
  }

  @media (max-width: 767px) {
    padding-block: 1.5rem;
    border-radius: ${({ theme }) => theme.radii.cardSm};
  }
`;

const HeadingBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-bottom: 1.5rem;

  h2 {
    font-size: ${({ theme }) => theme.fontSizes['3xl']};
    font-weight: 600;
    letter-spacing: -0.015em;
    color: #111111;

    @media (min-width: 640px) {
      font-size: ${({ theme }) => theme.fontSizes['4xl']};
    }

    @media (max-width: 767px) {
      font-size: clamp(1.4rem, 6vw, 1.75rem);
    }
  }

  p {
    font-size: ${({ theme }) => theme.fontSizes.sm};
    color: rgba(17, 17, 17, 0.6);
  }
`;

export function ContactSection() {
  return (
    <ContactWrapper id="contact-form">
      <ContactPanel>
        <HeadingBlock>
          <Eyebrow variant="dark">Direct Contact</Eyebrow>
          <h2>Let&apos;s build something exceptional.</h2>
          <p>Tell me about your project goals, technical requirements, and timeline.</p>
        </HeadingBlock>

        <ContactForm idPrefix="home-contact" />
      </ContactPanel>
    </ContactWrapper>
  );
}
