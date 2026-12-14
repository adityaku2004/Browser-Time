export type DocSectionGroup =
  | 'Getting Started'
  | 'User Guide'
  | 'Features'
  | 'Privacy'
  | 'Support'
  | 'Developers'
  | 'Project';

export type DocBlock =
  | {
      type: 'heading';
      id: string;
      level: 2 | 3;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: string[];
    }
  | {
      type: 'code';
      language: string;
      filename?: string;
      code: string;
    }
  | {
      type: 'callout';
      variant: 'info' | 'warning' | 'security';
      title: string;
      text: string;
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'steps';
      items: {
        title: string;
        detail: string;
        code?: string;
      }[];
    }
  | {
      type: 'screenshot';
      src: string;
      alt: string;
      caption: string;
      expectedPath: string;
    }
  | {
      type: 'faq';
      items: {
        question: string;
        answer: string;
      }[];
    }
  | {
      type: 'diagram';
      variant: 'architecture' | 'tracking-lifecycle' | 'score-formula';
      caption: string;
    };

export interface DocPage {
  slug: string;
  section: DocSectionGroup;
  title: string;
  description: string;
  readTime: string;
  versionTag: string;
  blocks: DocBlock[];
}

export interface SidebarNavItem {
  label: string;
  to: string;
  external?: boolean;
}

export interface SidebarGroup {
  title: string;
  items: SidebarNavItem[];
}
