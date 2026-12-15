import type { Component, DefineComponent } from 'vue';

export interface DemoRoute {
  path: string;
  examplePath?: string;
  shell?: 'workbench';
  nav: string;
  title: string;
  footer?: 'full' | 'compact';
  guest?: boolean;
  component: Component;
}

/** The official-site demo: layout plus the page for `route`. */
export declare const PortalDemoSite: DefineComponent<{
  /** Route without '#', e.g. 'capability' or 'tools/a1'. Unknown or empty shows the page index. */
  route?: string;
  /** Prepended to in-site links when navigating, e.g. 'portal/'. */
  linkPrefix?: string;
  /** Where the 伙伴工作台 entries go. */
  workbenchHref?: string;
}>;
export declare const routes: DemoRoute[];
export declare const persona: { name: string; initial: string; title: string };
