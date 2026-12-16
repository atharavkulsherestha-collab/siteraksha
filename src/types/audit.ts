export type OverallHealth = "Healthy" | "Needs Attention" | "Critical";

export interface BrokenLinkItem {
  url: string;
  status: number | "error";
  source: string;
}

export interface SpamMatchItem {
  keyword: string;
  location: string;
  snippet: string;
}

export interface BrokenImageFinding {
  pageUrl: string;
  brokenCount: number;
  placeholderCount: number;
}

export interface EmptyPageFinding {
  url: string;
  textLength: number;
}

export interface DeadNavLinksFinding {
  pageUrl: string;
  count: number;
}

export interface LeakedErrorFinding {
  pageUrl: string;
  matches: string[];
}

export interface ContentQualityFinding {
  pageUrl: string;
  duplicateBlocks: string[];
  outdatedYears: string[];
}

export interface GranularUxFindings {
  brokenImages: BrokenImageFinding[];
  emptyPages: EmptyPageFinding[];
  deadNavLinks: DeadNavLinksFinding[];
  leakedErrors: LeakedErrorFinding[];
  contentQuality: ContentQualityFinding[];
  overlappingFixedElements: number;
}

export interface PageSpeedScores {
  performance: number | null;
  seo: number | null;
  accessibility: number | null;
  lcpDisplay: string | null;
  error?: string;
}

export interface CriticalIssue {
  title: string;
  impact: string;
  plainEnglishExplanation: string;
}

export interface UxAndSpeedWarning {
  title: string;
  detail: string;
}

export interface AiAuditSummary {
  overallHealth: OverallHealth;
  criticalIssues: CriticalIssue[];
  uxAndSpeedWarnings: UxAndSpeedWarning[];
  workingWell: string[];
  aiGenerated: boolean;
}

export interface AuditScreenshots {
  mobile?: string;
  desktop?: string;
  offendingPage?: {
    url: string;
    reason: string;
    image: string;
  };
}

export interface AuditResponse {
  domain: string;
  normalizedUrl: string;
  auditedAt: string;
  httpStatus: number;
  loadTimeMs: number;
  mobileOverflow: boolean;
  mobileScrollWidth: number;
  mobileClientWidth: number;
  desktopOverflow: boolean;
  consoleErrors: string[];
  checkedLinksCount: number;
  brokenLinks: BrokenLinkItem[];
  spamMatches: SpamMatchItem[];
  granularFindings?: GranularUxFindings;
  pageSpeed: {
    mobile: PageSpeedScores;
    desktop: PageSpeedScores;
  };
  aiSummary: AiAuditSummary;
  screenshots?: AuditScreenshots;
}
