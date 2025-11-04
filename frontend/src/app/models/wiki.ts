export interface WikiEntry {
  id: string;
  title: string;
  summary?: string;
}

export interface WikiSection {
  id: string;
  title: string;
  entries: WikiEntry[];
}

export interface WikiContent {
  id: string;
  title: string;
  body: string;
  sectionId: string;
  breadcrumbs?: string[];
}

export interface Breadcrumb {
  label: string;
  url?: string;
}
