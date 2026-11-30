/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility - shared types
 * ---------------------------------------------------------------------------
 */

/** Any JSON value */
export type Json = string | number | boolean | null | Json[] | JsonObject;
export interface JsonObject {
  [key: string]: Json;
}

/** Form fields posted to the route (one string per name) */
export type Fields = Record<string, string>;

export interface ErrorResult {
  error: string;
  /** registerDomain: registered, but the settings are not ready yet */
  pending?: true;
}

/** fetchWidgetSettings / registerDomain: the widget-settings "Data" object, with the mobile fields on a paid plan */
export type WidgetSettings = JsonObject;

/** fetchWidgetSettings, for a website that is not registered yet (the page then calls registerDomain) */
export interface NotRegistered {
  not_registered: true;
}

/** getDashboardLink */
export interface DashboardLink {
  link: string;
}

/** fetchScanDetails, when there are no finished scan results yet */
export interface NoScan {
  no_scan: true;
  in_progress: boolean;
  message: string;
}

export interface Ratio {
  fixed: number;
  total: number;
  percentage: number;
}

/** fetchScanDetails: what the score card shows */
export interface ScoreSummary {
  domain: string;
  score: number;
  level: string;
  status: string;
  violations: Ratio;
  alt_text: Ratio;
  pages: { scanned: number; total: number };
  last_scan: string;
  report_url: string;
}

/** What the page template needs */
export interface Page {
  domain: string;
  name: string;
  email: string;
  theme: '' | 'light' | 'dark';
}
