'use client';

import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useScroll } from '../providers/SmoothScrollProvider';
import { CloseIcon } from '../ui/Icons';
import { ContactForm } from './ContactForm';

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

export function ContactModal() {
  const { isModalOpen, closeModal } = useScroll();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isModalOpen) {
        closeModal();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeModal]);

  return (
    <Backdrop
      $open={isModalOpen}
      onClick={closeModal}
      role="dialog"
      aria-modal="true"
      aria-label="Project Inquiry Modal"
    >
      <ModalPanel $open={isModalOpen} onClick={(e) => e.stopPropagation()}>
        <CloseButton type="button" onClick={closeModal} aria-label="Close modal">
          <CloseIcon size="1em" />
        </CloseButton>

        <HeadingBlock>
          <div className="modal-eyebrow">
            <span className="dot" />
            <span>Start a Project</span>
          </div>
          <h2>Let&apos;s build something exceptional.</h2>
          <p>Tell me about your project goals, technical requirements, and timeline.</p>
        </HeadingBlock>

        <ContactForm
          idPrefix="modal-contact"
          resetLabel="Close & Return"
          onReset={closeModal}
        />
      </ModalPanel>
    </Backdrop>
  );
}
