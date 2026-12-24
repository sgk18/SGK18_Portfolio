// One list of stops, used by both the Phaser scene and the HTML panels.

export type ZoneId =
  | "start"
  | "about"
  | "skills"
  | "work"
  | "projects"
  | "research"
  | "trophies"
  | "contact";

export interface Zone {
  id: ZoneId;
  label: string;
  /** Sprite sheets under public/game/, drawn left to right. */
  props: string[];
}

export const zones: readonly Zone[] = [
  { id: "start", label: "Start", props: ["sign"] },
  { id: "about", label: "About", props: ["desk"] },
  { id: "skills", label: "Skills", props: ["lab"] },
  { id: "work", label: "Work", props: ["office", "stage"] },
  { id: "projects", label: "Projects", props: ["billboard"] },
  { id: "research", label: "Research", props: ["library"] },
  { id: "trophies", label: "Awards", props: ["trophy"] },
  { id: "contact", label: "Contact", props: ["tower"] },
];

/** Distance between stops, in art pixels. */
export const ZONE_GAP = 520;
