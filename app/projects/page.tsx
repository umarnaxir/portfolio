'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { TagChip } from '@/components/ui/TagChip';
import { ArrowLeft, ArrowUpRight } from '@/components/ui/Icons';
import { projects } from '@/data/projects';
import { Container } from '@/styles/primitives';

const PageWrapper = styled.main`
  background: ${({ theme }) => theme.colors.background};
  padding-top: 6.5rem;
  padding-bottom: 4rem;
  min-height: 100vh;

  @media (max-width: 767px) {
    padding-top: 4.75rem;
    padding-bottom: 2rem;
  }
`;

const PageHeader = styled.div`
  margin-bottom: 2.25rem;

  @media (max-width: 767px) {
    margin-bottom: 1.75rem;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: ${({ theme }) => theme.fontSizes.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.accent};
    margin-bottom: 1.5rem;
    text-decoration: none;
    transition: transform 0.2s ease;

    &:hover {
      transform: translateX(-3px);
    }

    @media (max-width: 767px) {
      margin-bottom: 0.85rem;
      font-size: 0.8125rem;
    }
  }

  h1 {
    font-size: ${({ theme }) => theme.fontSizes['5xl']};
    font-weight: 600;
    letter-spacing: -0.025em;
    margin-top: 1rem;

    @media (min-width: 640px) {
      font-size: ${({ theme }) => theme.fontSizes['6xl']};
    }

    @media (max-width: 767px) {
      font-size: clamp(1.55rem, 6.4vw, 2rem);
      margin-top: 0.65rem;
    }
  }

  p {
    margin-top: 0.85rem;
    max-width: 44rem;
    font-size: ${({ theme }) => theme.fontSizes.base};
    color: rgba(17, 17, 17, 0.62);
    line-height: 1.6;

    @media (max-width: 767px) {
      font-size: 0.85rem;
      line-height: 1.5;
    }
  }
`;

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;

  @media (max-width: 767px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-inline: -1rem;
    padding-inline: 1rem;
    padding-bottom: 0.25rem;
    margin-bottom: 1.5rem;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const FilterBtn = styled.button<{ $active: boolean }>`
  flex: 0 0 auto;
  border-radius: 6px;
  padding: 0.5rem 1.1rem;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: 500;
  cursor: pointer;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;

  @media (max-width: 767px) {
    padding: 0.45rem 0.9rem;
    font-size: 0.78rem;
  }

  ${({ $active, theme }) =>
    $active
      ? `
        background: ${theme.colors.ink};
        color: #ffffff;
        border: 1px solid ${theme.colors.ink};
      `
      : `
        background: ${theme.colors.surface};
        color: rgba(17, 17, 17, 0.7);
        border: 1px solid rgba(230, 229, 226, 0.8);

        &:hover {
          background: ${theme.colors.surface2};
          color: #111111;
        }
      `}
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.75rem;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
  }
`;

/* No border, no shadow — the card is defined only by its surface and typography. */
const Card = styled.a`
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-radius: 10px;
  background: #0a0a0a;
  color: #ffffff;
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: translateY(-2px);
    }

    &:hover .card-preview-img {
      transform: scale(1.03);
    }

    &:hover .card-action {
      color: #cf8047;
    }
  }
`;

const CardImage = styled.div`
  width: 100%;
  height: 220px;
  background: #111111;
  overflow: hidden;

  @media (max-width: 767px) {
    height: 190px;
  }

  .card-preview-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
  }
`;

const CardContent = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 1.4rem 1.5rem;

  @media (max-width: 767px) {
    padding: 1.15rem;
  }

  .top-meta {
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
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .year {
      flex-shrink: 0;
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.5);
      font-variant-numeric: tabular-nums;
    }
  }

  h2 {
    margin-top: 0.9rem;
    font-size: ${({ theme }) => theme.fontSizes['2xl']};
    font-weight: 600;
    letter-spacing: -0.025em;
    line-height: 1.25;
    color: #ffffff;
  }

  p {
    margin-top: 0.6rem;
    font-size: 0.82rem;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.68);
  }

  .tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 1rem;

    > span {
      font-size: 0.68rem;
      padding: 0.25rem 0.55rem;
      border-color: rgba(255, 255, 255, 0.16);
      color: rgba(255, 255, 255, 0.78);
    }
  }

  .card-action {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    margin-top: auto;
    padding-top: 1rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.85);
    transition: color 0.25s ease;
  }
`;

const PRIMARY_FILTERS = ['E-Commerce', 'Education', 'Agency', 'AI', 'Healthcare', 'Logistics', 'Enterprise'];
const FILTERS = ['All', ...PRIMARY_FILTERS, 'Other'];

function matchesFilter(category: string, tags: string[], filter: string) {
  const haystack = `${category} ${tags.join(' ')}`.toLowerCase();
  const needle = filter.toLowerCase();
  if (filter === 'All') return true;
  if (filter === 'Other') {
    return !PRIMARY_FILTERS.some((key) => haystack.includes(key.toLowerCase()));
  }
  return haystack.includes(needle);
}

export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredProjects = projects.filter((project) =>
    matchesFilter(project.category, project.tags, activeFilter)
  );

  return (
    <PageWrapper>
      <Container>
        <PageHeader>
          <Link href="/" className="back-link">
            <ArrowLeft size="0.95rem" />
            <span>Back to Portfolio</span>
          </Link>
          <Eyebrow variant="dark">Project Archive</Eyebrow>
          <h1>All Engineered Works</h1>
          <p>
            The complete archive of {projects.length} digital products — web platforms, e-commerce stores, AI systems, and full-stack applications delivered across education, healthcare, logistics, and enterprise teams.
          </p>
        </PageHeader>

        <FilterRow role="group" aria-label="Filter projects by category">
          {FILTERS.map((filter) => (
            <FilterBtn
              key={filter}
              type="button"
              $active={activeFilter === filter}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </FilterBtn>
          ))}
        </FilterRow>

        <ProjectsGrid>
          {filteredProjects.map((project) => (
            <Card key={project.id} href={project.link || '#'} target="_blank" rel="noopener noreferrer">
              {project.image && (
                <CardImage>
                  <img
                    src={project.image}
                    alt={project.title}
                    className="card-preview-img"
                    loading="lazy"
                  />
                </CardImage>
              )}

              <CardContent>
                <div className="top-meta">
                  <span className="category">{project.category}</span>
                  <span className="year">{project.year}</span>
                </div>

                <h2>{project.title}</h2>
                <p>{project.description}</p>

                <div className="tags-row">
                  {project.tags.map((tag) => (
                    <TagChip key={tag} variant="light">
                      {tag}
                    </TagChip>
                  ))}
                </div>

                <span className="card-action">
                  <span>Live Demo</span>
                  <ArrowUpRight size="0.9rem" />
                </span>
              </CardContent>
            </Card>
          ))}
        </ProjectsGrid>
      </Container>
    </PageWrapper>
  );
}
