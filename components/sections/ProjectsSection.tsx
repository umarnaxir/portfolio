'use client';

import React, { useEffect, useRef } from 'react';
import styled, { css } from 'styled-components';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TagChip } from '../ui/TagChip';
import { ArrowUpRight, ArrowRight } from '../ui/Icons';
import { projects } from '@/data/projects';
import type { Project } from '@/types';
import { Container } from '@/styles/primitives';
import { useMobileCarousel } from '@/hooks/useMobileCarousel';
import { MobileCarouselControls } from '../ui/MobileCarouselControls';

const FEATURED_PROJECTS: Project[] = projects.filter((project) => project.featured);

const ProjectsWrapper = styled.section`
  background: ${({ theme }) => theme.colors.background};
  position: relative;
  overflow-x: clip;

  @media (max-width: 767px) {
    padding-bottom: 1.5rem;
  }
`;

const HeaderBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
  text-align: center;

  @media (max-width: 767px) {
    align-items: flex-start;
    text-align: left;
    margin-bottom: 1.5rem;
  }
`;

const ProjectsH2 = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.foreground};

  @media (min-width: 640px) {
    font-size: ${({ theme }) => theme.fontSizes['5xl']};
  }

  @media (max-width: 767px) {
    font-size: clamp(1.45rem, 6vw, 1.8rem);
  }
`;

const SubtitleText = styled.p`
  margin-top: 0.7rem;
  max-width: 38rem;
  font-size: ${({ theme }) => theme.fontSizes.base};
  color: rgba(17, 17, 17, 0.62);
  line-height: 1.55;

  @media (max-width: 767px) {
    font-size: 0.85rem;
    line-height: 1.5;
  }
`;

/* The whole showcase (heading + cards) is pinned on desktop so the intro stays visible. */
const DesktopShowcase = styled.div`
  display: none;

  @media (min-width: 1024px) {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding-top: 3rem;
    padding-bottom: 2.25rem;
    overflow: hidden;
  }

  @media (min-width: 1024px) and (max-height: 760px) {
    padding-top: 2rem;
    padding-bottom: 1.5rem;
  }
`;

const MobileShowcase = styled(Container)`
  padding-top: 2.25rem;

  @media (min-width: 1024px) {
    display: none;
  }

  @media (max-width: 767px) {
    padding-top: 1.75rem;
  }
`;

const HorizontalViewport = styled.div`
  width: 100%;
  overflow: hidden;
`;

const HorizontalTrack = styled.div`
  display: flex;
  gap: 2rem;
  width: max-content;
  padding-left: calc(max(0px, (100vw - 78rem) / 2) + 2rem);
  padding-right: calc(max(0px, (100vw - 78rem) / 2) + 2rem);
  will-change: transform;
`;

const MobileProjectsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.75rem;

  @media (min-width: 1024px) {
    display: none;
  }

  @media (max-width: 767px) {
    flex-direction: row;
    gap: 0.75rem;
    margin-inline: -1rem;
    padding: 0.25rem 1rem 0.75rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    touch-action: pan-x pan-y;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const MobileProjectSlide = styled.div`
  width: 100%;

  @media (max-width: 767px) {
    flex: 0 0 86%;
    max-width: 22rem;
    scroll-snap-align: start;
    scroll-margin-left: 1rem;
    display: flex;
  }
`;

/* Clean 60/40 card: no borders, no shadows, no gradient seam. */
const ProjectCard = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: #0a0a0a;
  color: #ffffff;
  border-radius: 10px;
  overflow: hidden;

  @media (min-width: 1024px) {
    flex: 0 0 auto;
    flex-direction: row;
    width: clamp(660px, 60vw, 900px);
    height: clamp(450px, 58vh, 560px);
  }

  @media (min-width: 768px) and (max-width: 1023px) {
    min-height: 25rem;
  }

  @media (max-width: 767px) {
    border-radius: 8px;
  }
`;

const CardImage = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 100%;
  height: 230px;
  background: #111111;
  overflow: hidden;

  @media (min-width: 1024px) {
    flex: 0 0 60%;
    width: 60%;
    height: 100%;
  }

  @media (min-width: 768px) and (max-width: 1023px) {
    height: 270px;
  }

  @media (max-width: 767px) {
    height: 190px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @media (hover: hover) and (pointer: fine) {
    ${ProjectCard}:hover & img {
      transform: scale(1.03);
    }
  }
`;

const CardContent = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 1.5rem;
  background: #0a0a0a;

  @media (min-width: 1024px) {
    flex: 0 0 40%;
    width: 40%;
    padding: 1.75rem 1.6rem;
  }

  @media (max-width: 767px) {
    padding: 1.1rem;
  }

  .meta-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;

    .category {
      font-size: 0.66rem;
      font-weight: 600;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #cf8047;
      background: rgba(207, 128, 71, 0.12);
      padding: 0.3rem 0.55rem;
      border-radius: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .year {
      flex-shrink: 0;
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.5);
      font-variant-numeric: tabular-nums;
    }
  }

  h3 {
    margin-top: 1rem;
    font-size: clamp(1.25rem, 1.7vw, 1.7rem);
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.25;
    color: #ffffff;

    @media (max-width: 767px) {
      font-size: 1.2rem;
      margin-top: 0.8rem;
    }
  }

  p {
    margin-top: 0.75rem;
    font-size: 0.82rem;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.68);

    @media (max-width: 767px) {
      font-size: 0.8rem;
      line-height: 1.55;
    }
  }

  .tags-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 1.15rem;

    > span {
      font-size: 0.68rem;
      padding: 0.25rem 0.55rem;
      border-color: rgba(255, 255, 255, 0.16);
      color: rgba(255, 255, 255, 0.78);
    }

    @media (max-width: 767px) {
      margin-top: 0.9rem;
    }
  }

  .card-actions {
    margin-top: auto;
    padding-top: 1.15rem;
    display: flex;
    gap: 0.55rem;
    border-top: 1px solid rgba(255, 255, 255, 0.08);

    @media (max-width: 767px) {
      flex-direction: column;
      gap: 0.45rem;
      padding-top: 0.95rem;
      margin-top: 1.1rem;
    }
  }
`;

const actionButtonStyles = css<{ $primary?: boolean }>`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.62rem 0.75rem;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease, transform 0.25s ease;

  ${({ $primary }) =>
    $primary
      ? `
        background: #ffffff;
        color: #0a0a0a;
        border: 1px solid #ffffff;
      `
      : `
        background: transparent;
        color: rgba(255, 255, 255, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.22);
      `}

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: translateY(-2px);
      background: ${({ theme }) => theme.colors.accentFrom};
      border-color: ${({ theme }) => theme.colors.accentFrom};
      color: #ffffff;
    }
  }

  &:active {
    transform: translateY(0);
  }
`;

const ActionButton = styled.a<{ $primary?: boolean }>`
  ${actionButtonStyles}
`;

const ActionLink = styled(Link)<{ $primary?: boolean }>`
  ${actionButtonStyles}
`;

const ViewMoreBox = styled.div`
  display: flex;
  justify-content: center;
  padding-top: 2.5rem;
  padding-bottom: 2.5rem;

  @media (max-width: 767px) {
    padding-top: 1.5rem;
    padding-bottom: 1rem;
  }
`;

const ViewAllLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  border-radius: 6px;
  padding: 0.7rem 1.6rem;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: 600;
  background: ${({ theme }) => theme.colors.ink};
  color: #ffffff;
  text-decoration: none;
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.3s ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: translateY(-2px);
      background: ${({ theme }) => theme.colors.accent};
    }
  }

  @media (max-width: 767px) {
    padding: 0.65rem 1.25rem;
    font-size: 0.8rem;
  }
`;

function ProjectIntro() {
  return (
    <HeaderBox>
      <ProjectsH2>Featured Projects</ProjectsH2>
      <SubtitleText>
        A curated showcase of flagship web platforms, e-commerce systems, and full-stack applications engineered for performance and conversion.
      </SubtitleText>
    </HeaderBox>
  );
}

function ProjectCardView({ project, mobile = false }: { project: Project; mobile?: boolean }) {
  return (
    <ProjectCard>
      <CardImage>
        {project.image && (
          <img src={project.image} alt={project.title} loading="lazy" />
        )}
      </CardImage>

      <CardContent>
        <div className="meta-row">
          <span className="category">{project.category}</span>
          <span className="year">{project.year}</span>
        </div>

        <h3>{project.title}</h3>
        <p>{project.description}</p>

        <div className="tags-group">
          {(mobile ? project.tags.slice(0, 4) : project.tags.slice(0, 5)).map((tag) => (
            <TagChip key={tag} variant="light">
              {tag}
            </TagChip>
          ))}
        </div>

        <div className="card-actions">
          <ActionButton
            href={project.link || '#'}
            target="_blank"
            rel="noopener noreferrer"
            $primary
          >
            <span>Live on</span>
            <ArrowUpRight size="0.875rem" />
          </ActionButton>
          <ActionLink href="/projects">
            <span>View Project</span>
            <ArrowRight size="0.875rem" />
          </ActionLink>
        </div>
      </CardContent>
    </ProjectCard>
  );
}

export function ProjectsSection() {
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const {
    trackRef: mobileTrackRef,
    setSlideRef,
    activeIndex,
    goToSlide,
    handleScroll,
  } = useMobileCarousel(FEATURED_PROJECTS.length, {
    align: 'start',
    enableCardScale: true,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const track = trackRef.current;
    const pinSection = pinSectionRef.current;
    if (!track || !pinSection) return;

    const mm = gsap.matchMedia();

    // Distance is recomputed on every refresh/resize so the final card is never clipped.
    mm.add('(min-width: 1024px)', () => {
      const getDistance = () => {
        const viewport = track.parentElement?.clientWidth || window.innerWidth;
        return Math.max(0, track.scrollWidth - viewport);
      };

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinSection,
          start: 'top top',
          end: () => `+=${Math.max(getDistance(), 1)}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <ProjectsWrapper id="projects">
      {/* Desktop: pinned sticky showcase with the heading permanently visible */}
      <DesktopShowcase ref={pinSectionRef}>
        <Container>
          <ProjectIntro />
        </Container>
        <HorizontalViewport>
          <HorizontalTrack ref={trackRef}>
            {FEATURED_PROJECTS.map((project) => (
              <ProjectCardView key={project.id} project={project} />
            ))}
          </HorizontalTrack>
        </HorizontalViewport>
      </DesktopShowcase>

      {/* Tablet: vertical list. Mobile: native swipe carousel. */}
      <MobileShowcase>
        <ProjectIntro />
      </MobileShowcase>

      <Container>
        <MobileProjectsList ref={mobileTrackRef} onScroll={handleScroll} role="list">
          {FEATURED_PROJECTS.map((project, index) => (
            <MobileProjectSlide key={project.id} ref={setSlideRef(index)} role="listitem">
              <ProjectCardView project={project} mobile />
            </MobileProjectSlide>
          ))}
        </MobileProjectsList>

        <MobileCarouselControls
          total={FEATURED_PROJECTS.length}
          activeIndex={activeIndex}
          onSelect={goToSlide}
          labelPrefix="Project"
        />

        <ViewMoreBox>
          <ViewAllLink href="/projects">
            <span>View All {projects.length} Projects</span>
            <ArrowRight size="1em" />
          </ViewAllLink>
        </ViewMoreBox>
      </Container>
    </ProjectsWrapper>
  );
}
