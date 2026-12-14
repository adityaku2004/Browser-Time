import { DocPage, SidebarGroup } from './types';
import { gettingStartedDocs } from './getting-started/docsGettingStarted';
import { userGuideDocs } from './user-guide/docsUserGuide';
import { featuresDocs } from './features/docsFeatures';
import { privacyDocs } from './privacy/docsPrivacy';
import { supportDocs } from './support/docsSupport';
import { developersDocs } from './developers/docsDevelopers';
import { changelogDocs } from './support/docsChangelog';

export const SITE_CONFIG = {
  brandName: 'FocusTrack',
  packageName: 'Browser Time - Productivity & Time Tracking',
  extensionId: 'browsertime@productivity.extension',
  version: 'v1.2',
  supportedBrowsers: ['Chrome 109+', 'Firefox 109.0+', 'Edge / Brave / Arc'],
  githubRepoUrl: 'https://github.com/<username>/<repository-name>',
  githubIssuesUrl: 'https://github.com/<username>/<repository-name>/issues',
  firefoxAddonsUrl: 'https://addons.mozilla.org/firefox/',
};

export const ALL_DOCS: DocPage[] = [
  ...gettingStartedDocs,
  ...userGuideDocs,
  ...featuresDocs,
  ...privacyDocs,
  ...supportDocs,
  ...developersDocs,
  ...changelogDocs,
];

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    title: 'GETTING STARTED',
    items: [
      { label: 'Introduction', to: '/getting-started/introduction' },
      { label: 'Installation', to: '/getting-started/installation' },
      { label: 'Quick Start', to: '/getting-started/quick-start' },
    ],
  },
  {
    title: 'USER GUIDE',
    items: [
      { label: 'Dashboard', to: '/user-guide/dashboard' },
      { label: 'Time Tracking', to: '/user-guide/time-tracking' },
      { label: 'Website Analytics', to: '/user-guide/website-analytics' },
      { label: 'Productivity', to: '/user-guide/productivity' },
      { label: 'Heatmaps', to: '/user-guide/heatmaps' },
      { label: 'Reports', to: '/user-guide/reports' },
      { label: 'Settings', to: '/user-guide/settings' },
    ],
  },
  {
    title: 'FEATURES',
    items: [
      { label: 'Tracking System', to: '/features/tracking-system' },
      { label: 'Usage Statistics', to: '/features/usage-statistics' },
      { label: 'Productivity Score', to: '/features/productivity-score' },
      { label: 'Activity Analysis', to: '/features/activity-analysis' },
    ],
  },
  {
    title: 'PRIVACY',
    items: [
      { label: 'Overview', to: '/privacy/overview' },
      { label: 'Permissions', to: '/privacy/permissions' },
      { label: 'Data Storage', to: '/privacy/data-storage' },
      { label: 'Data Management', to: '/privacy/data-management' },
    ],
  },
  {
    title: 'SUPPORT',
    items: [
      { label: 'FAQ', to: '/support/faq' },
      { label: 'Troubleshooting', to: '/support/troubleshooting' },
      { label: 'Report an Issue', to: '/support/report-an-issue' },
    ],
  },
  {
    title: 'DEVELOPERS',
    items: [
      { label: 'Architecture', to: '/developers/architecture' },
      { label: 'Setup', to: '/developers/setup' },
      { label: 'Build Instructions', to: '/developers/build-instructions' },
      { label: 'Contributing', to: '/developers/contributing' },
    ],
  },
  {
    title: 'PROJECT',
    items: [
      { label: 'Changelog', to: '/project/changelog' },
      { label: 'GitHub Repository', to: SITE_CONFIG.githubRepoUrl, external: true },
      { label: 'Firefox Add-ons', to: SITE_CONFIG.firefoxAddonsUrl, external: true },
    ],
  },
];

export function getDocBySlug(slug: string): DocPage | undefined {
  return ALL_DOCS.find((doc) => doc.slug === slug);
}

export function getPrevNextDocs(slug: string): {
  prev: DocPage | null;
  next: DocPage | null;
} {
  const index = ALL_DOCS.findIndex((doc) => doc.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_DOCS[index - 1] : null,
    next: index < ALL_DOCS.length - 1 ? ALL_DOCS[index + 1] : null,
  };
}
