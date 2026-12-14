import { DocPage } from '../types';

export const developersDocs: DocPage[] = [
  {
    slug: '/developers/architecture',
    section: 'Developers',
    title: 'System & Repository Architecture',
    description:
      'Directory layout, separation between the browser extension and static documentation portal, build targets, and state synchronization.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'project-diagram',
        level: 2,
        text: 'High-Level Architecture',
      },
      {
        type: 'diagram',
        variant: 'architecture',
        caption: 'FocusTrack browser extension runtime architecture paired with the isolated GitHub Pages documentation portal.',
      },
      {
        type: 'heading',
        id: 'directory-structure',
        level: 2,
        text: 'Repository Directory Structure',
      },
      {
        type: 'code',
        language: 'text',
        filename: 'Repository Layout',
        code: '.\n├── public/\n│   ├── background.js              # MV3 service worker / Firefox background script\n│   ├── manifest.json              # Chrome/Chromium Manifest V3\n│   ├── manifest.firefox.json      # Firefox Manifest V3 (gecko data_collection_permissions)\n│   └── icons/                     # Extension toolbar icons (16, 48, 128)\n├── src/                           # Browser extension React + TypeScript UI\n│   ├── components/                # Charts, calendar grid, replay scrubber, return analysis\n│   ├── pages/                     # 9 extension views (Dashboard, ReturnAnalysis, WebsiteCalendar, ...)\n│   └── services/                  # timeTrackingService.ts, websiteReturnService.ts, calendarReplayService.ts\n├── scripts/build-extensions.js    # Generates chrome-dist/ and firefox-dist/ from dist/\n├── docs/                          # Structured documentation content modules\n├── docs-site/                     # Standalone Vite documentation portal for GitHub Pages\n├── vite.config.ts                 # Extension build config (base: "./")\n├── vite.docs.config.ts            # Standalone docs build config (outDir: "docs-dist")\n└── .github/workflows/deploy-docs.yml',
      },
      {
        type: 'callout',
        variant: 'info',
        title: 'Strict Extension / Docs Isolation',
        text: 'The documentation portal in docs-site/ does not import src/services/timeTrackingService.ts or touch browser extension APIs, ensuring GitHub Pages builds remain lightweight, static, and side-effect free.',
      },
    ],
  },
  {
    slug: '/developers/setup',
    section: 'Developers',
    title: 'Local Development Setup',
    description:
      'Prerequisites, dependency installation, extension dev server, standalone docs dev server, and TypeScript typechecking.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'dev-commands',
        level: 2,
        text: 'Install Dependencies & Start Dev Servers',
      },
      {
        type: 'paragraph',
        text: 'The repository uses React 19, TypeScript 5.8, Vite 6.2, Tailwind CSS v4, and Lucide React icons. Run separate scripts depending on whether you are working on the extension dashboard or the documentation website:',
      },
      {
        type: 'code',
        language: 'bash',
        filename: 'Development Scripts',
        code: '# Install dependencies\nnpm install\n\n# Run the extension UI in web preview mode (http://localhost:3000)\nnpm run dev\n\n# Run the standalone FocusTrack documentation site (http://localhost:3000)\nnpm run dev:docs\n\n# Run TypeScript typechecking across extension & docs\nnpm run lint',
      },
    ],
  },
  {
    slug: '/developers/build-instructions',
    section: 'Developers',
    title: 'Build & GitHub Pages Deployment',
    description:
      'Compile Chrome and Firefox extension packages via scripts/build-extensions.js and build/deploy docs-dist/ to GitHub Pages.',
    readTime: '4 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'extension-builds',
        level: 2,
        text: 'Building Chrome & Firefox Extension Distributions',
      },
      {
        type: 'code',
        language: 'bash',
        filename: 'Extension Build Pipeline',
        code: '# Clean previous artifacts and compile dist/, chrome-dist/, and firefox-dist/\nnpm run clean\nnpm run build\n\n# Optional Firefox AMO static validation\nnpx addons-linter firefox-dist/\n\n# Package Firefox .xpi archive\nnpx web-ext build --source-dir firefox-dist/',
      },
      {
        type: 'heading',
        id: 'github-pages-build',
        level: 2,
        text: 'Building & Deploying the Documentation Portal',
      },
      {
        type: 'paragraph',
        text: 'vite.docs.config.ts builds docs-site/ into docs-dist/, automatically copies index.html to 404.html, and writes a .nojekyll file so static assets resolve smoothly on GitHub Pages.',
      },
      {
        type: 'code',
        language: 'bash',
        filename: 'Docs Static Build & Preview',
        code: '# Build for relative paths (./)\nnpm run build:docs\n\n# Or specify a GitHub repository subpath explicitly\nDOCS_BASE_PATH="/<repository-name>/" npm run build:docs\n\n# Preview production build locally\nnpm run preview:docs',
      },
      {
        type: 'heading',
        id: 'github-actions-workflow',
        level: 2,
        text: 'Automated GitHub Actions Deployment',
      },
      {
        type: 'paragraph',
        text: 'The repository includes .github/workflows/deploy-docs.yml, which triggers on pushes to main or manual workflow_dispatch. In your GitHub repository settings under Settings → Pages → Build and deployment, set Source to "GitHub Actions". The published URL follows https://<username>.github.io/<repository-name>/ (or https://<username>.github.io/ for user/org root repositories).',
      },
    ],
  },
  {
    slug: '/developers/contributing',
    section: 'Developers',
    title: 'Contributing Guidelines',
    description:
      'Coding conventions, privacy guardrails, verification checklist, and adding real screenshots to the documentation portal.',
    readTime: '3 min read',
    versionTag: 'v1.2',
    blocks: [
      {
        type: 'heading',
        id: 'pr-checklist',
        level: 2,
        text: 'Pull Request & Verification Checklist',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Maintain strict TypeScript compatibility across both src/ and docs-site/ (npm run lint must pass with zero errors).',
          'Never introduce external analytics SDKs, remote telemetry calls, or unnecessary manifest permissions.',
          'Verify both npm run build (chrome-dist/ & firefox-dist/) and npm run build:docs (docs-dist/) succeed cleanly before pushing.',
          'Keep extension runtime code decoupled from docs-site/ documentation modules.',
        ],
      },
      {
        type: 'heading',
        id: 'adding-screenshots',
        level: 2,
        text: 'Adding Extension Screenshots to Documentation',
      },
      {
        type: 'paragraph',
        text: 'Documentation pages load authentic extension screenshots from docs-site/public/images/. Capture PNG screenshots from the live extension and place them at the paths listed below—the ScreenshotFigure component picks them up automatically:',
      },
      {
        type: 'code',
        language: 'text',
        filename: 'Expected Screenshot Paths',
        code: 'docs-site/public/images/\n├── dashboard.png\n├── return-analysis.png\n├── website-calendar.png\n├── browsing-replay.png\n├── extension-popup.png\n└── settings.png',
      },
    ],
  },
];
