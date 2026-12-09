import React from "react";
import { Composition, Still } from "remotion";
import { Story } from "./Story";
import { Thumbnail } from "./Thumbnail";
import { FPS, W, H, T } from "./lib/clock";
import "./lib/fonts";

export const Root: React.FC = () => (
  <>
    <Composition id="Story" component={Story} durationInFrames={Math.ceil(T.total * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Thumbnail" component={Thumbnail} width={W} height={H} />
  </>
);
