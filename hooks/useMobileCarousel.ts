'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface UseMobileCarouselOptions {
  align?: 'start' | 'center';
  enableCardScale?: boolean;
}

/**
 * Tracks the active slide of a native scroll-snap track and provides a smooth
 * programmatic goToSlide helper. Deliberately keeps motion minimal — there is
 * no image/content parallax in this hook.
 */
export function useMobileCarousel(count: number, options: UseMobileCarouselOptions = {}) {
  const { align = 'start', enableCardScale = true } = options;

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const setSlideRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      slideRefs.current[index] = el;
    },
    []
  );

  const resetTransforms = useCallback(() => {
    slideRefs.current.forEach((slide) => {
      if (slide) gsap.set(slide, { clearProps: 'transform,opacity' });
    });
  }, []);

  const updateActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;

    if (window.innerWidth >= 768) {
      resetTransforms();
      setActiveIndex((prev) => (prev === 0 ? prev : 0));
      return;
    }

    const style = window.getComputedStyle(track);
    const padLeft = parseFloat(style.paddingLeft) || 0;
    const trackRect = track.getBoundingClientRect();
    const anchorTrack =
      align === 'center' ? trackRect.left + trackRect.width / 2 : trackRect.left + padLeft;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let closestIdx = 0;
    let minDistance = Infinity;

    slideRefs.current.forEach((slide, idx) => {
      if (!slide) return;
      const slideRect = slide.getBoundingClientRect();
      const anchorSlide =
        align === 'center' ? slideRect.left + slideRect.width / 2 : slideRect.left;
      const pixelDiff = anchorSlide - anchorTrack;
      const absDiff = Math.abs(pixelDiff);

      if (absDiff < minDistance) {
        minDistance = absDiff;
        closestIdx = idx;
      }

      if (enableCardScale && !prefersReducedMotion) {
        const stride = Math.max(slideRect.width, 1);
        const dist = Math.min(absDiff / stride, 1);
        gsap.set(slide, {
          scale: 1 - dist * 0.02,
          opacity: 1 - dist * 0.12,
        });
      }
    });

    setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, [align, enableCardScale, resetTransforms]);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateActiveIndex();
    });
  }, [updateActiveIndex]);

  const goToSlide = useCallback(
    (rawIndex: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const index = Math.max(0, Math.min(count - 1, rawIndex));
      const slide = slideRefs.current[index];
      if (!slide) return;

      const style = window.getComputedStyle(track);
      const padLeft = parseFloat(style.paddingLeft) || 0;
      const targetLeft =
        align === 'center'
          ? slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2
          : Math.max(0, slide.offsetLeft - padLeft);

      setActiveIndex(index);

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        track.scrollLeft = targetLeft;
        updateActiveIndex();
        return;
      }

      gsap.killTweensOf(track);
      track.style.scrollSnapType = 'none';

      gsap.to(track, {
        scrollLeft: targetLeft,
        duration: 0.55,
        ease: 'power3.out',
        onUpdate: updateActiveIndex,
        onComplete: () => {
          track.style.scrollSnapType = '';
          updateActiveIndex();
        },
        onInterrupt: () => {
          track.style.scrollSnapType = '';
        },
      });
    },
    [align, count, updateActiveIndex]
  );

  useEffect(() => {
    const track = trackRef.current;
    const cancelOnTouch = () => {
      if (!track) return;
      gsap.killTweensOf(track);
      track.style.scrollSnapType = '';
    };

    const rafInit = requestAnimationFrame(updateActiveIndex);
    window.addEventListener('resize', updateActiveIndex);
    track?.addEventListener('touchstart', cancelOnTouch, { passive: true });

    return () => {
      cancelAnimationFrame(rafInit);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', updateActiveIndex);
      track?.removeEventListener('touchstart', cancelOnTouch);
      if (track) gsap.killTweensOf(track);
      resetTransforms();
    };
  }, [updateActiveIndex, resetTransforms]);

  return {
    trackRef,
    setSlideRef,
    activeIndex,
    goToSlide,
    handleScroll,
  };
}
