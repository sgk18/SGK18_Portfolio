import * as Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { CityScene, type CityEvents } from "./scenes/CityScene";

export interface GameHandle {
  setProgress: (progress: number) => void;
  destroy: () => void;
}

export function createGame(
  parent: HTMLElement,
  options: CityEvents & { progress: () => number; onError: () => void },
): GameHandle {
  const city = new CityScene(options, options.progress);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#090a1c",
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    // The page scrolls normally over the canvas, including by touch
    input: { mouse: false, touch: false, keyboard: false },
    scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
    scene: [new BootScene(options.onError), city],
  });

  return {
    setProgress: (progress) => city.setProgress(progress),
    destroy: () => game.destroy(true),
  };
}
