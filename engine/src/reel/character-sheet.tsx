import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Hero } from "./Hero";
import type { ReelExpr, ReelPose } from "./character-types";
import { B, KIT } from "./brandkit";
import { fonts } from "../brand";

// Every expression and pose of the brand's character on one page, for approving it before a video is made.
//   node tools/reel/brand.mjs sheet
const CELLS: [ReelExpr, ReelPose, number, [number, number]?][] = [
  ["neutral", "idle", 0], ["happy", "wave", 0.5], ["laughing", "cheer", 0], ["shocked", "handsUp", 0], ["skeptical", "chin", 0],
  ["thinking", "explain", 0], ["dizzy", "shrug", 0], ["sad", "idle", 0], ["angry", "point", 0.7], ["mindblown", "pointL", 0],
  ["happy", "thumbs", 0], ["neutral", "idle", 0.3, [28, -28]], ["happy", "fly", 0, [10, -6]], ["laughing", "slide", 0, [-38, -58]], ["neutral", "explain", 1],
];
const NAMES = ["", "", "", "", "", "", "", "", "", "", "", "walking", "flying", "sliding", "talking"];
const Sheet: React.FC = () => {
  const t = 1 + useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{ background: B.dark, padding: 40, fontFamily: fonts.sans, color: B.text }}>
      <div style={{ fontSize: 48, fontWeight: 800, textAlign: "center" }}>{KIT.character.name || KIT.name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14, marginTop: 24 }}>
        {CELLS.map(([expr, pose, talk, legs], i) => (
          <div key={i} style={{ background: B.surface, borderRadius: 22, height: 430, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: 14 }}>
            <Hero expr={expr} pose={pose} talk={talk} t={t} legs={legs} stick={pose === "explain"} width={250} />
            <div style={{ fontSize: 24, marginTop: 12, opacity: 0.85 }}>{NAMES[i] || `${expr} · ${pose}`}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
registerRoot(() => <Composition id="Character-Sheet" component={Sheet} durationInFrames={30} fps={30} width={1920} height={1480} />);
