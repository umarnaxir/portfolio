# Umar Nazir | Software Engineer & SEO Executive Portfolio

Personal portfolio website for **Umar Nazir**, Lead Engineer at **Vipthra Technologies** and Founder & CEO of **NexGen Developers**. Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Styled Components v6**, **GSAP + ScrollTrigger**, and **Lenis** smooth scrolling.

## Visual & Design System

The interface combines near-white content surfaces (`#ffffff`, `#f1f0ee`), high-contrast deep ink blocks (`#0a0a0a`), concrete studio gray hero atmosphere (`#989a9c`), and burnt-orange accents (`#b15f2c`, `#cf8047`, `#97501f`), paired with the **Onest** typeface and a viewport-adaptive root grid (`hooks/useAdaptiveGrid.ts`).

## Key Features & Sections

- **Minimal Fixed Navbar (`Header.tsx` & `NavOverlay.tsx`)**: Displays brand identity, live studio local time (`useLiveClock.ts`), and a fullscreen dark navigation drawer (`Home`, `About`, `Projects`, `Experience`, `Services`, `Contact`) with automatic closing on navigation.
- **Interactive Hero (`HeroSection.tsx`, `LiquidRevealCanvas.tsx`, `HeroCardCarousel.tsx`)**:
  - Full-bleed cursor-following sunset-orange liquid canvas trail and dual-layer radial spotlights.
  - Centered transparent portrait (`/images/umar.png`) anchored at the bottom with subtle hover lighting transitions and locked positioning.
  - Background `UMAR` watermark, left-aligned hero headline (`Software Engineer & SEO Executive`), social links, and an interactive highlight carousel card.
- **The Engineer Statement (`AboutSection.tsx`)**: Features the `/images/umar.jpeg` portrait in a 3D tilt card alongside a GSAP ScrollTrigger word-by-word animated statement.
- **Engineering Methodology (`CreativeBand.tsx`)**: "From Conception to Search Dominance" showcase with four-stage interactive methodology cards (`Think`, `Design`, `Build`, `Grow`), asymmetric corners, ScrollTrigger entrance, and cursor-driven 3D tilt.
- **Featured Projects (`ProjectsSection.tsx` & `/projects`)**: Sticky desktop horizontal showcase with 60/40 image-to-detail cards and a visible section heading, responsive stacked cards on tablet/mobile, plus a full category-filterable directory of all 22 reference projects at `/projects`.
- **Work Experience & Leadership (`ExperienceSection.tsx`)**: Sticky milestone sidebar paired with vertically stacking ScrollTrigger career cards covering NexGen Developers, Vipthra Technologies, Saibbyweb, and Harmukh Technologies.
- **Services & Stats (`ServicesSection.tsx` & `StatsSection.tsx`)**: Interactive full-width service rows covering Web Development, Full-Stack Systems, Mobile Apps, E-Commerce, Technical SEO, and AI/ML Solutions, followed by a dark metrics panel with scroll-driven counters.
- **Footer & Inquiry Flow (`Footer.tsx`, `ContactModal.tsx`, `app/api/contact/route.ts`)**: Direct contact channel cards (WhatsApp, LinkedIn, GitHub, Email, Phone), watermark typography, and an inquiry modal backed by a Next.js API endpoint (`/api/contact`).

## Tech Stack

- **Framework**: Next.js `16.4.5` (App Router & Turbopack)
- **Language**: TypeScript `^5`
- **UI Library**: React `19.3.0`
- **Styling**: `styled-components` `^6.6.0` (compiler transform enabled in `next.config.ts`) & `styled-system` `^5.1.5`
- **Animations**: `gsap` `^3.15.1` (`ScrollTrigger`)
- **Smooth Scrolling**: `lenis` `^1.3.27`
- **Validation & Email**: `zod` `^4.6.7`, `nodemailer` `^10.6.1` (SMTP)
- **Linting & Tests**: ESLint `^9` (`eslint-config-next`), Node.js built-in test runner

## Project Structure

```text
nexgen/
├── app/
│   ├── api/contact/route.ts                # Contact inquiry POST endpoint
│   ├── projects/                # Filterable full projects showcase page
│   ├── layout.tsx               # Root layout, metadata, OpenGraph & StyledComponentsRegistry
│   └── page.tsx                 # Main portfolio landing page
├── components/
│   ├── providers/
│   │   ├── AppClientShell.tsx   # ThemeProvider, GlobalStyle, Lenis, header/footer shell
│   │   └── SmoothScrollProvider.tsx
│   ├── sections/                # Hero, About, CreativeBand, Projects, Experience, Services, Stats, Footer
│   └── ui/                      # PillButton, Eyebrow, TagChip, AnimatedLink, SVG Icons
├── data/
│   ├── personal.ts              # Bio, stats, contact details & social URLs
│   ├── projects.ts              # Project entries and screenshots
│   ├── experience.ts            # Career timeline milestones
│   └── services.ts              # Service capabilities catalog
├── hooks/
│   ├── useAdaptiveGrid.ts       # Viewport-based root rem scaling
│   └── useLiveClock.ts          # Real-time local studio time & date
├── lib/
│   ├── contact-schema.ts        # Shared Zod contact validation & field errors
│   ├── contact-email.ts         # SMTP config parsing, escaping & email template
│   └── registry.tsx             # Server-side Styled Components registry
├── public/
│   └── images/                  # Portrait photos (umar.png, umar.jpeg) & project previews
├── styles/
│   ├── GlobalStyle.ts           # Base resets & Onest font styles
│   ├── primitives.ts            # Shared layout Container primitive
│   └── theme.ts                 # Color palette, typography scale, spacing & breakpoints
├── types/
│   ├── index.ts                 # Portfolio TypeScript interfaces
│   └── styled.d.ts              # Styled Components DefaultTheme declaration
└── next.config.ts               # Styled Components compiler & remote image patterns
```

## Getting Started

### Prerequisites

- **Node.js** `20.x` or later
- **npm** (or compatible package manager)

### Installation

```bash
git clone <your-repository-url>
cd nexgen
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Start

```bash
npm run build
npm run start
```

To serve production mode on a specific host and port (e.g., port `8000`):

```bash
npx next start -H 0.0.0.0 -p 8000
```

### Contact Form Environment Variables

The inquiry form validates on the client with Zod, posts JSON to `/api/contact`, validates again on the server, and sends email through Nodemailer over SMTP.

Copy `.env.example` to `.env.local` for local development and fill in your real values. `.env*` files are gitignored; never commit credentials.

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST` | SMTP server host (for Gmail: `smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (commonly `465` for SSL or `587` for STARTTLS) |
| `SMTP_SECURE` | Boolean: `true`/`1`/`yes`/`on` for SSL, `false`/`0`/`no`/`off` for STARTTLS |
| `SMTP_USER` | Authenticated sending address; also used as the email `from` address |
| `SMTP_PASS` | SMTP password or Gmail app password (never the account password) |

Messages are delivered to the inbox configured in `data/personal.ts` (`personalInfo.email`). The visitor's submitted email is set as `replyTo`, so replying in your mail client goes directly to them. No SMTP credentials are logged.

For deployment, add the same five variables in your hosting provider's dashboard (for example, Vercel → Project Settings → Environment Variables) for every environment where the form should send mail.

### Type Checking, Linting & Tests

```bash
npx tsc --noEmit
npm run lint
npm test
```

## Customization

- **Profile & Socials**: Update `data/personal.ts` for contact numbers, email, location, and social URLs.
- **Projects, Experience & Services**: Edit `data/projects.ts`, `data/experience.ts`, and `data/services.ts`.
- **Visual Assets**: Replace portrait imagery in `public/images/` (`umar.png`, `umar.jpeg`) and project previews in `public/images/projects/`.
- **Theme Colors & Typography**: Modify design tokens in `styles/theme.ts`.
- **Contact Form Delivery**: Configure the five SMTP variables above and adjust `personalInfo.email` in `data/personal.ts` to change the destination inbox.

## Deployment

Deploy directly with [Vercel](https://vercel.com) or any Node.js hosting provider supporting Next.js App Router:

1. Push the repository to GitHub (`.gitignore` excludes dependencies, build outputs, local AI/editor tooling, and `.env*` secrets).
2. Import the repository in Vercel with framework preset **Next.js**.
3. Add the `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS` variables described above.

## Contact

- **Name**: Umar Nazir
- **Email**: `erumarnazir@gmail.com`
- **GitHub**: [@umarnaxir](https://github.com/umarnaxir)
- **LinkedIn**: [/in/umar-nazir19](https://www.linkedin.com/in/umar-nazir19/)
- **X**: [@umr_nazir](https://x.com/umr_nazir)
- **Live Site**: [https://umarnazir.vercel.app](https://umarnazir.vercel.app)
