import React from "react";
import { AbsoluteFill, Audio, Composition, Folder, Sequence, staticFile } from "remotion";
import { CaptionOverlay } from "../../reels/CaptionOverlay";
import { LogoEndCard } from "../../fillers/LogoEndCard";
import { ReelEpisodeScene, ReelWatermark, beatsToCaptions, FPS, HANDLE, sceneFrames } from "./scene";
import type { ReelSceneProps } from "./scene";
import { MG_TEMPLATES as BASE_MG } from "./mg";
import { STORIES, STORY_MG } from "../story";
import type { ReelEpisode } from "./types";
import { B } from "../brandkit";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MG_TEMPLATES: Record<string, React.FC<any>> = { ...BASE_MG, ...STORY_MG };

// A scene is either a painted world (ReelEpisodeScene) or an animated vector story (spec.story).
const ReelScene: React.FC<ReelSceneProps> = (p) => {
  const S = p.spec.story ? STORIES[p.spec.story] : undefined;
  return S ? <S {...p} /> : <ReelEpisodeScene {...p} />;
};

// V1 scenes: ProRes 422 HQ full frame. Everything else: ProRes 4444 with alpha.
const hq = async () => ({ defaultCodec: "prores" as const, defaultVideoImageFormat: "jpeg" as const, defaultPixelFormat: "yuv422p10le" as const, defaultProResProfile: "hq" as const });
const alpha = async () => ({ defaultCodec: "prores" as const, defaultVideoImageFormat: "png" as const, defaultPixelFormat: "yuva444p10le" as const, defaultProResProfile: "4444" as const });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReelMg: React.FC<{ template: string; props: Record<string, any> }> = ({ template, props }) => {
  const C = MG_TEMPLATES[template];
  if (!C) throw new Error(`Unknown MG template "${template}". Known: ${Object.keys(MG_TEMPLATES).join(", ")}`);
  return <C {...props} />;
};

// Review preview: every layer stacked like the Resolve timeline (minus light leak + SFX), with the VO.
// Never delivered; used for contact sheets and a quick watch-through before Resolve.
const ReelPreview: React.FC<{ ep: ReelEpisode; rms: number[] }> = ({ ep, rms }) => {
  const frames = Math.round(ep.voEnd * FPS);
  const C = (m: ReelEpisode["mg"][number]) => MG_TEMPLATES[m.template];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ep.scenes.map((sc, i) => {
        const from = Math.round(sc.start * FPS);
        const to = i < ep.scenes.length - 1 ? Math.round(ep.scenes[i + 1].start * FPS) : frames;
        return (
          <Sequence key={sc.id} from={from} durationInFrames={to - from}>
            <Sequence from={-HANDLE}><ReelScene ep={ep.id} spec={sc} voEnd={ep.voEnd} rms={rms} /></Sequence>
          </Sequence>
        );
      })}
      <ReelWatermark />
      {ep.mg.map((m) => {
        const T = C(m);
        return <Sequence key={m.id} from={Math.round(m.start * FPS)} durationInFrames={Math.round((m.end - m.start) * FPS)}><T {...m.props} /></Sequence>;
      })}
      <Sequence durationInFrames={frames}><CaptionOverlay y={ep.captionY ?? 230} size={140} captions={beatsToCaptions(ep.beats)} /></Sequence>
      <Sequence from={frames} durationInFrames={ep.endCard.frames}><AbsoluteFill style={{ background: B.dark }} /><LogoEndCard lines={ep.endCard.lines} eyebrow={ep.endCard.eyebrow} phone={ep.endCard.phone} /></Sequence>
      <Audio src={staticFile(`reel/${ep.id.toLowerCase()}/vo.mp3`)} />
    </AbsoluteFill>
  );
};

// Composition ids (tools/reel/render-episode.mjs relies on these):
//   <EP>-S<scene.id>, <EP>-MG<mg.id>, <EP>-Captions, <EP>-Watermark, <EP>-EndCard, <EP>-Preview (review only)
export const ReelEpisodeFolder: React.FC<{ ep: ReelEpisode; rms: number[] }> = ({ ep, rms }) => {
  if (!ep.voEnd || !ep.scenes.length) return null; // scaffolded, not timed yet
  const frames = Math.round(ep.voEnd * FPS);
  return (
    <Folder name={ep.id}>
      {ep.scenes.map((sc) => (
        <Composition key={sc.id} id={`${ep.id}-S${sc.id}`} component={ReelScene} durationInFrames={sceneFrames(sc)} fps={FPS} width={1080} height={1920}
          defaultProps={{ ep: ep.id, spec: sc, voEnd: ep.voEnd, rms }} calculateMetadata={hq} />
      ))}
      {ep.mg.map((m) => (
        <Composition key={m.id} id={`${ep.id}-MG${m.id}`} component={ReelMg} durationInFrames={Math.round((m.end - m.start) * FPS)} fps={FPS} width={1080} height={1920}
          defaultProps={{ template: m.template, props: m.props }} calculateMetadata={alpha} />
      ))}
      <Composition id={`${ep.id}-Captions`} component={CaptionOverlay} durationInFrames={frames} fps={FPS} width={1080} height={1920}
        defaultProps={{ y: ep.captionY ?? 230, size: 140, captions: beatsToCaptions(ep.beats) }} calculateMetadata={alpha} />
      <Composition id={`${ep.id}-Watermark`} component={ReelWatermark} durationInFrames={frames} fps={FPS} width={1080} height={1920} calculateMetadata={alpha} />
      <Composition id={`${ep.id}-EndCard`} component={LogoEndCard} durationInFrames={ep.endCard.frames} fps={FPS} width={1080} height={1920}
        defaultProps={{ lines: ep.endCard.lines, eyebrow: ep.endCard.eyebrow, phone: ep.endCard.phone }} calculateMetadata={alpha} />
      <Composition id={`${ep.id}-Preview`} component={ReelPreview} durationInFrames={frames + ep.endCard.frames} fps={FPS} width={1080} height={1920} defaultProps={{ ep, rms }} />
    </Folder>
  );
};
