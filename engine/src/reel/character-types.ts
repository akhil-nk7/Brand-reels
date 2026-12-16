// What the engine and a character agree on. Every brand's character (brand-kits/<name>/character/character.tsx)
// takes ReelProps and draws itself in a 400 x 520 box with its feet at y 500.
export type ReelExpr =
  | "neutral" | "happy" | "laughing" | "shocked" | "skeptical" | "thinking"
  | "dizzy" | "sad" | "angry" | "mindblown";
export type ReelPose = "idle" | "explain" | "point" | "shrug" | "thumbs" | "cheer" | "wave" | "chin" | "handsUp"
  // story poses (EP08+): left-hand point, flying, sliding
  | "pointL" | "fly" | "slide";


// arm angles in degrees (0 = hanging straight down, positive = swings outward/up)
export type HandKind = "fist" | "point" | "thumb" | "open";
type ArmSpec = { l: number; r: number; lHand?: HandKind; rHand?: HandKind };
export const POSES: Record<ReelPose, ArmSpec> = {
  idle: { l: 14, r: 14 },
  explain: { l: 18, r: 150, rHand: "point" },
  point: { l: 16, r: 98, rHand: "point" },
  shrug: { l: 105, r: 105, lHand: "open", rHand: "open" },
  thumbs: { l: 16, r: 70, rHand: "thumb" },
  cheer: { l: 160, r: 160, lHand: "open", rHand: "open" },
  wave: { l: 16, r: 150, rHand: "open" },
  chin: { l: 16, r: 40, rHand: "fist" },
  handsUp: { l: 140, r: 140, lHand: "open", rHand: "open" },
  pointL: { l: 122, r: 18, lHand: "point" },
  fly: { l: 48, r: 48 },
  slide: { l: 152, r: 128, lHand: "open", rHand: "open" },
};

export type ReelProps = {
  expr: ReelExpr;
  pose: ReelPose;
  /** 0..1 mouth opening from the VO envelope */
  talk: number;
  /** seconds, drives idle motion and blinks */
  t: number;
  /** -1..1 pupils look direction */
  lookX?: number;
  lookY?: number;
  /** 0..1 blend toward the previous pose (for smooth pose changes) */
  armL?: number;
  armR?: number;
  width?: number;
  /** leg swing in degrees [left, right] for walking / flying / sliding (default: standing still) */
  legs?: [number, number];
  /** teacher's pointer stick in the pointing hand */
  stick?: boolean;
};

