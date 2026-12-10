// Shapes of the content files. Content is plain data: no markup, no styling.

export type Media =
  | { kind: 'clip'; src: string; poster: string; alt: string; width: number; height: number }
  | { kind: 'pair'; before: string; after: string; alt: string; labels: [string, string]; width: number; height: number }
  | { kind: 'archon-chart' };

export interface Fact {
  /** The number or short value, shown large. */
  value: string;
  label: string;
}

export interface Project {
  /** Must match the stop id in src/content/tour.ts. */
  id: string;
  title: string;
  /** What kind of thing it is, in a few words. */
  kind: string;
  /** Languages and year, shown small. */
  meta: string;
  summary: string;
  facts: Fact[];
  how: string[];
  result: string;
  stack: string[];
  repo: string;
  /** The project's own website, shown as the main button before the repo link. */
  site?: string;
  /** Text for the repo button. Left out, it reads "View on GitHub". */
  linkLabel?: string;
  media: Media;
  /** Small print under the media, such as a credit. */
  note?: string;
}
