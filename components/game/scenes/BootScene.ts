import * as Phaser from "phaser";
import { skillCategories } from "@/data/profile";
import { zones } from "../zones";

/** Skill sprites that float in the lab, two or three from each category. */
export const CHIP_SKILLS = skillCategories.flatMap((c) => c.skills.slice(0, 3));

export class BootScene extends Phaser.Scene {
  constructor(private readonly onError: () => void) {
    super("boot");
  }

  preload() {
    const bar = this.add.rectangle(this.scale.width / 2 - 100, this.scale.height / 2, 1, 8, 0x40e0ff).setOrigin(0, 0.5);
    this.load.on("progress", (value: number) => bar.setSize(Math.max(1, value * 200), 8));
    this.load.once("loaderror", this.onError);

    const path = "/game/";
    for (const name of ["sky", "skyline-far", "skyline-mid", "skyline-near", "ground", "paper"]) {
      this.load.image(name, `${path}${name}.png`);
    }
    this.load.spritesheet("drone", `${path}drone.png`, { frameWidth: 56, frameHeight: 44 });
    for (const prop of zones.flatMap((z) => z.props)) {
      this.load.spritesheet(prop, `${path}prop-${prop}.png`, { frameWidth: 160, frameHeight: 150 });
    }
    CHIP_SKILLS.forEach((skill, i) => this.load.spritesheet(`chip-${i}`, skill.sprite, { frameWidth: 40, frameHeight: 40 }));
  }

  create() {
    this.anims.create({
      key: "hover",
      // Mostly hovering, with a blink now and then
      frames: this.anims.generateFrameNumbers("drone", { frames: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 3] }),
      frameRate: 9,
      repeat: -1,
    });
    this.scene.start("city");
  }
}
