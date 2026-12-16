import React from "react";
import { ReelEpisodeFolder } from "./reel/engine/register";
import { EPISODES } from "./reel/episodes";

export const RemotionRoot: React.FC = () => <>{EPISODES.map(({ ep, rms }) => <ReelEpisodeFolder key={ep.id} ep={ep} rms={rms} />)}</>;
