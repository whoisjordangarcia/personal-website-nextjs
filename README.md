# Personal Website v4

<p align="center">
  <img src="docs/jordangarcia_ss.png?raw=1" alt="Website screenshot" width="800" />
</p>

A terminal-themed personal portfolio website featuring a CLI aesthetic with animated typing effects and an interactive tmux-inspired status bar.

## Features

- **Terminal Interface** — Simulated terminal with realistic typing animations and command-line aesthetics
- **Animated Content** — Staggered link reveal, terminal-style hover (color inversion)
- **Tmux Status Bar** — Interactive status bar with keyboard shortcuts (Ctrl+b prefix):
  - `?` — Help panel
  - `%` — Split window vertically
  - `"` — Split window horizontally
  - `c` — New window
  - `d` — Detach
- **Catppuccin Theme** — Consistent color palette using the Catppuccin Macchiato theme
- **Analytics** — Tally analytics (self-hosted, Umami-compatible) for privacy-friendly tracking
- **Dotfiles Endpoint** — Serves boot script from GitHub dotfiles repository

## Tech Stack

| Category         | Technology                  |
| ---------------- | --------------------------- |
| **Runtime**      | Bun                         |
| **Framework**    | Next.js 16 (App Router)     |
| **UI**           | React 19, TypeScript        |
| **Styling**      | Tailwind CSS 4, Catppuccin  |
| **Fonts**        | Ioskeley Mono, Geist Sans   |
| **Validation**   | Zod                         |
| **Code Quality** | Oxlint, Oxfmt, Knip, Vitest |
| **Deployment**   | Vercel                      |

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5 (pinned in `package.json`)
- Node 26 (`.nvmrc`)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/whoisjordangarcia/personal-website-nextjs.git
   cd personal-website-nextjs
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and configure:

   | Variable                       | Description                  |
   | ------------------------------ | ---------------------------- |
   | `NEXT_PUBLIC_TALLY_WEBSITE_ID` | Tally website ID             |
   | `NEXT_PUBLIC_TALLY_SCRIPT_URL` | URL to the Tally tracker     |

4. **Start development server**

   ```bash
   bun run dev            # next dev at http://localhost:3000
   ```

### Production Build

```bash
bun run build          # next build
bun run start          # serve the production build locally
```

Vercel builds a preview for every PR and deploys `main` from git.

## Scripts

| Script                 | Description                         |
| ---------------------- | ----------------------------------- |
| `bun run dev`          | Start development server (Next.js)  |
| `bun run build`        | Create production build             |
| `bun run start`        | Serve the production build locally  |
| `bun run prepr`        | Every check, before opening a PR    |
| `bun run knip`         | Find unused files, exports and deps |
| `bun run test:unit`    | Run unit tests                      |
| `bun run lint`         | Run Oxlint                          |
| `bun run typecheck`    | Run TypeScript type checker         |
| `bun run format:check` | Check code formatting (Oxfmt)       |
| `bun run format`       | Format code with Oxfmt              |

## Project Structure

```
personal-website-nextjs/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── _components/        # React components
│   │   │   ├── terminal/       # Terminal UI (HomeTerminal, TerminalLine)
│   │   │   └── tmux/           # Tmux status bar component
│   │   ├── dotfiles/           # Dotfiles boot script endpoint
│   │   ├── layout.tsx          # Root layout with fonts and providers
│   │   └── page.tsx            # Homepage
│   ├── styles/                 # Global CSS with Tailwind
│   └── env.js                  # Environment variable validation
├── public/                     # Static assets
│   └── fonts/                  # Ioskeley Mono font files
├── docs/                       # Documentation assets
└── [config files]              # Oxlint, Oxfmt, TypeScript, etc.
```

## Acknowledgments

- Built with [Create T3 App](https://create.t3.gg)
- Color theme: [Catppuccin](https://github.com/catppuccin/catppuccin)
- Font: [Ioskeley Mono](https://github.com/ahatem/IoskeleyMono)
