'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import Link from 'next/link';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { ArrowLeft, ArrowUpRight } from '@/components/ui/Icons';
import { projects } from '@/data/projects';
import { Container } from '@/styles/primitives';

const PageWrapper = styled.main`
  background: #fdf8f4;
  padding-top: 5.25rem;
  padding-bottom: 3rem;
  min-height: 100vh;

  @media (max-width: 767px) {
    padding-top: 4.25rem;
    padding-bottom: 2rem;
  }
`;

/* Right-aligned utility row, immediately below the navbar. */
const TopBar = styled.div`
  display: flex;
  justify-content: flex-end;
  padding-bottom: 1.25rem;

  @media (max-width: 767px) {
    padding-bottom: 1rem;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.78rem;
    font-weight: 600;
    color: rgba(17, 17, 17, 0.62);
    text-decoration: none;
    transition: color 0.2s ease, transform 0.2s ease;

    &:hover {
      color: ${({ theme }) => theme.colors.accent};
      transform: translateX(-2px);
    }
  }
`;

const PageHeader = styled.div`
  margin-bottom: 1.75rem;

  @media (max-width: 767px) {
    margin-bottom: 1.5rem;
  }

  h1 {
    font-size: ${({ theme }) => theme.fontSizes['5xl']};
    font-weight: 600;
    letter-spacing: -0.025em;
    margin-top: 0.85rem;

    @media (min-width: 640px) {
      font-size: ${({ theme }) => theme.fontSizes['6xl']};
    }

    @media (max-width: 767px) {
      font-size: clamp(1.55rem, 6.4vw, 2rem);
      margin-top: 0.6rem;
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
  margin-bottom: 1.5rem;

  @media (max-width: 767px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-inline: -1rem;
    padding-inline: 1rem;
    padding-bottom: 0.25rem;
    margin-bottom: 1.25rem;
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
  gap: 1.25rem;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(1.5rem, 3vw, 3rem);
  }
`;

/* Editorial archive card: full image, quiet type, solid action. */
const Card = styled.a`
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  border: 1px solid #eee5de;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(72, 46, 28, 0.06);
  color: ${({ theme }) => theme.colors.foreground};
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s ease, border-color 0.3s ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: translateY(-2px);
      border-color: #e3d4c8;
      box-shadow: 0 10px 28px rgba(72, 46, 28, 0.09);
    }

    &:hover .card-preview-img {
      transform: scale(1.02);
    }

    &:hover .card-cta {
      background: #222222;
    }
  }
`;

const CardImage = styled.div`
  position: relative;
  box-sizing: border-box;
  width: 100%;
  aspect-ratio: 1.64;
  border-radius: 9px 9px 0 0;
  background: #f8f6f4;
  overflow: hidden;

  @media (max-width: 767px) {
    aspect-ratio: 1.5;
  }

  .card-preview-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    display: block;
    transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .live-badge {
    position: absolute;
    right: 1rem;
    bottom: 1.25rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.8rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.92);
    color: #111111;
    font-size: 0.76rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    backdrop-filter: blur(6px);
  }

  .live-badge::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #111111;
  }
`;

const CardContent = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 1.5rem 1rem 1.25rem;

  @media (max-width: 767px) {
    padding: 1.15rem 0.75rem 1rem;
  }

  .meta-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.76rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #858585;
  }

  h2 {
    margin-top: 0.9rem;
    font-size: 1.85rem;
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.15;
    color: #000000;

    @media (max-width: 767px) {
      font-size: 1.5rem;
    }
  }

  p {
    margin-top: 0.65rem;
    font-size: 1rem;
    line-height: 1.55;
    color: #595959;

    @media (max-width: 767px) {
      font-size: 0.86rem;
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: auto;
    padding-top: 2rem;

    @media (max-width: 767px) {
      flex-direction: column;
      align-items: stretch;
      gap: 1rem;
      padding-top: 1.5rem;
    }
  }

  .tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    min-width: 0;

    > span {
      padding: 0.4rem 0.7rem;
      border-radius: 7px;
      background: #f5f5f5;
      color: #494949;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      white-space: nowrap;
    }
  }

  .card-cta {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    min-width: 13rem;
    min-height: 2.6rem;
    padding: 0.65rem 1rem;
    border-radius: 999px;
    background: #000000;
    color: #ffffff;
    font-size: 0.76rem;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    transition: background 0.25s ease;

    @media (max-width: 767px) {
      align-self: flex-end;
      min-width: 11rem;
    }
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
        <TopBar>
          <Link href="/" className="back-link">
            <ArrowLeft size="0.9rem" />
            <span>Back to Portfolio</span>
          </Link>
        </TopBar>

        <PageHeader>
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
                  <span className="live-badge">Live Project</span>
                </CardImage>
              )}

              <CardContent>
                <div className="meta-line">
                  <span>{project.year}</span>
                  <span aria-hidden="true">•</span>
                  <span>{project.category}</span>
                </div>

                <h2>{project.title}</h2>
                <p>{project.description}</p>

                <div className="card-footer">
                  <div className="tags-row">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                    {project.tags.length > 3 && (
                      <span>+{project.tags.length - 3}</span>
                    )}
                  </div>

                  <span className="card-cta">
                    <span>Live on</span>
                    <ArrowUpRight size="0.9rem" />
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </ProjectsGrid>
      </Container>
    </PageWrapper>
  );
}
