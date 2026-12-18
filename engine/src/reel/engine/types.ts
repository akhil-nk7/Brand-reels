import type { ReelExpr, ReelPose } from "../Hero";
import type { Caption } from "../../reels/CaptionBlock";
import type { Line } from "../../components/WordReveal";

// One reels = one Episode JSON file in src/reel/episodes/<id>.json.
// Every time is in seconds on the voice-over (VO starts at timeline frame 0).

export type ReelKey = { at: number; expr: ReelExpr; pose: ReelPose; look?: [number, number] };
export type ReelCam = { s: [number, number]; x: [number, number]; y: [number, number] };

export type ReelSceneSpec = {
  id: string; // "01-job-gone": number prefix = order on V1
  world: string; // file name (no .png) in public/reel/<ep>/worlds/
  start: number;
  end: number;
  cam: ReelCam; // scale / x / y from -> to over the scene (slow push)
  keys: ReelKey[]; // expression + pose changes, first one at `start`
  charX?: number; // feet centre x (default 540)
  charY?: number; // feet y (default 1570)
  charW?: number; // bot width (default 450)
  story?: string; // animated vector world: a key of STORIES (src/reel/story/index.ts). Then world/cam/keys are unused.
};

// Caption beat: lead words, one KEYWORD (Inter Tight 800), tail words (Anek Malayalam handles both scripts).
// Write them in the brand's caption language.
export type ReelBeat = {
  span: [number, number];
  lead?: [string, number, number]; // text, first-word time, last-word time (words spread evenly between)
  keyword?: [string, number];
  tail?: [string, number, number];
  tone: Caption["tone"]; // white = statement, red = problem / warning, lime = answer / win
  size?: number; // shrink long keywords (default 140; 110-130 for 11+ letters)
};

export type ReelMgSpec = {
  id: string; // "01-JobGone"
  start: number;
  end: number;
  template: string; // a key of MG_TEMPLATES (src/reel/engine/mg.tsx)
  props: Record<string, unknown>;
};

export type ReelSfxHit = {
  frame: number; // timeline frame (0 = VO start)
  file: string; // file name in <edit>/<EP>/sfx/
  track: 2 | 3; // A2, or A3 when it overlaps another hit
  db: number;
  moment: string; // what it lands on (for the review table)
};

export type ReelMarker = { frame: number; color: "Blue" | "Red" | "Yellow" | "Green"; name: string; note: string };

// This video's own imagery, invented from its script before anything is drawn. tools/reel/visuals.mjs compares it with earlier videos.
export type ReelLook = {
  idea: string; // the script as one picture: "learning only from videos is like swimming on the sofa"
  place: string; // where it happens
  cast?: string[]; // 2+ things in this world that are alive (face, will, reaction), besides the character
  thread?: string; // what runs through the whole video: a chase, a cable, a growing tower
  objects: string[]; // 5+ real things from that place
  colours: string[]; // 4+ world colours (#RRGGBB) from the place and its time of day, not the brand's
  light: string;
  style: string; // how it is drawn: cut paper, ink on paper, flat shapes, neon signs ...
  calm?: boolean; // the person asked for a quiet video: skips the liveliness check
  sameWorldAs?: string; // a series the person asked for
};

export type ReelEpisode = {
  id: string; // "EP01"
  title: string;
  look?: ReelLook;
  voEnd: number; // seconds of VO
  captionY: number; // caption block top (default 230)
  vo: string; // VO file name in <edit>/<EP>/vo/
  scenes: ReelSceneSpec[];
  beats: ReelBeat[];
  mg: ReelMgSpec[];
  endCard: { lines: Line[]; eyebrow: string; phone: string; frames: number };
  lightLeaks: { frame: number; frames: number }[];
  sfx: ReelSfxHit[];
  markers: ReelMarker[];
  project?: string; // Resolve project name (default "<EP> v1")
  music?: { file: string; db?: number }; // optional bed on A4 (absolute path); else A4 stays empty for the editor
};
