import type React from "react";
import type { ReelSceneProps } from "../engine/scene";
// Animated worlds, one per video. tools/reel/new-story.mjs adds the lines (keep the markers).
// @story-imports
import { FollowCard, Statement } from "./cards";

export const STORIES: Record<string, React.FC<ReelSceneProps>> = {
  // @story-entries
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const STORY_MG: Record<string, React.FC<any>> = {
  // @story-cards
  Statement, FollowCard,
};
