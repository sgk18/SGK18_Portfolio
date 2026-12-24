import * as Phaser from "phaser";
import { ZONE_GAP, zones } from "../zones";
import { CHIP_SKILLS } from "./BootScene";

const ART_W = 480;
const ART_H = 270;
const GROUND_Y = 232;
const HOVER_Y = GROUND_Y - 40;
const FIRST_X = 0;
const LAST_X = FIRST_X + (zones.length - 1) * ZONE_GAP;

export interface CityEvents {
  /** The stop the drone is nearest to. */
  onZone: (index: number) => void;
  onCollect: (count: number, total: number) => void;
}

interface Chip {
  sprite: Phaser.GameObjects.Image;
  x: number;
  collected: boolean;
}

/**
 * The world is a row of stops. Page scroll sets a target position, the
 * guide drone flies to it, and everything else is placed relative to it.
 */
export class CityScene extends Phaser.Scene {
  private progress = 0;
  private guideX = FIRST_X;
  private zoom = 3;
  private anchor = 0.3;
  private zone = -1;
  private collected = 0;

  private sky!: Phaser.GameObjects.Image;
  private layers: { sprite: Phaser.GameObjects.TileSprite; speed: number }[] = [];
  private ground!: Phaser.GameObjects.TileSprite;
  private earth!: Phaser.GameObjects.Rectangle;
  private world!: Phaser.GameObjects.Container;
  private drone!: Phaser.GameObjects.Sprite;
  private glow!: Phaser.GameObjects.Ellipse;
  private props: { sprite: Phaser.GameObjects.Sprite; x: number }[] = [];
  private chips: Chip[] = [];

  constructor(
    private readonly events_: CityEvents,
    private readonly startProgress: () => number,
  ) {
    super("city");
  }

  create() {
    this.sky = this.add.image(0, 0, "sky").setOrigin(0.8, 0);
    this.layers = (["skyline-far", "skyline-mid", "skyline-near"] as const).map((key, i) => ({
      sprite: this.add.tileSprite(0, 0, ART_W, ART_H, key).setOrigin(0, 0),
      speed: [0.12, 0.28, 0.5][i],
    }));
    this.earth = this.add.rectangle(0, 0, 1, 1, 0x121222).setOrigin(0, 0);
    this.ground = this.add.tileSprite(0, 0, ART_W, ART_H - GROUND_Y, "ground").setOrigin(0, 0);
    this.world = this.add.container(0, 0);

    zones.forEach((zone, i) => {
      zone.props.forEach((name, n) => {
        // A second prop stands a little further along the street
        const x = FIRST_X + i * ZONE_GAP + n * 190;
        const sprite = this.add.sprite(x, GROUND_Y, name, 0).setOrigin(0.5, 1);
        this.world.add(sprite);
        this.props.push({ sprite, x });
      });
    });

    const skillsX = FIRST_X + zones.findIndex((z) => z.id === "skills") * ZONE_GAP;
    this.chips = CHIP_SKILLS.map((_, i) => {
      const x = skillsX - 90 + i * 17;
      const y = GROUND_Y - 62 - (i % 3) * 20;
      const sprite = this.add.image(x, y, `chip-${i}`, 12).setScale(0.5);
      this.tweens.add({ targets: sprite, y: y - 6, duration: 900 + (i % 4) * 130, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.world.add(sprite);
      return { sprite, x, collected: false };
    });

    const paperX = FIRST_X + zones.findIndex((z) => z.id === "research") * ZONE_GAP + 96;
    const paper = this.add.image(paperX, GROUND_Y - 50, "paper");
    this.tweens.add({ targets: paper, y: paper.y - 10, angle: 8, duration: 1100, yoyo: true, repeat: -1 });
    this.glow = this.add.ellipse(FIRST_X, GROUND_Y + 1, 44, 5, 0x40e0ff, 0.35);
    this.drone = this.add.sprite(FIRST_X, HOVER_Y, "drone").play("hover");
    this.world.add([paper, this.glow, this.drone]);

    // Start where the page already is, without flying there
    this.progress = this.startProgress();
    this.guideX = this.targetX();

    this.scale.on("resize", this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off("resize", this.layout, this));
    this.layout();
  }

  setProgress(progress: number) {
    this.progress = progress;
  }

  private targetX() {
    return FIRST_X + Phaser.Math.Clamp(this.progress, 0, 1) * (LAST_X - FIRST_X);
  }

  /** Sizes everything for the current window. Phones keep the street in the top half. */
  private layout() {
    const { width, height } = this.scale;
    const phone = width < 768;
    this.zoom = phone ? 2 : Phaser.Math.Clamp(Math.floor(height / 240), 2, 4);
    this.anchor = phone ? 0.4 : 0.3;
    const groundScreenY = Math.round(height * (phone ? 0.44 : 0.8));
    const top = groundScreenY - GROUND_Y * this.zoom;

    this.sky.setScale(Math.max(width / ART_W, height / ART_H)).setPosition(width * 0.8, 0);
    for (const { sprite } of this.layers) {
      sprite.setSize(Math.ceil(width / this.zoom) + 1, ART_H).setScale(this.zoom).setPosition(0, top);
    }
    this.ground
      .setSize(Math.ceil(width / this.zoom) + 1, ART_H - GROUND_Y)
      .setScale(this.zoom)
      .setPosition(0, groundScreenY);
    const earthY = groundScreenY + (ART_H - GROUND_Y) * this.zoom;
    this.earth.setPosition(0, earthY).setSize(width, Math.max(0, height - earthY));
    this.world.setScale(this.zoom).setPosition(0, top);
    this.place();
  }

  private place() {
    const camX = this.guideX - (this.scale.width * this.anchor) / this.zoom;
    this.world.x = Math.round(-camX * this.zoom);
    for (const { sprite, speed } of this.layers) sprite.tilePositionX = Math.round(camX * speed);
    this.ground.tilePositionX = Math.round(camX);
    this.drone.x = Math.round(this.guideX);
    this.glow.x = this.drone.x;
  }

  update(time: number, delta: number) {
    const diff = this.targetX() - this.guideX;
    this.guideX += diff * (1 - Math.exp(-delta / 130));
    if (Math.abs(diff) > 1.5) this.drone.setFlipX(diff < 0);
    // Bob gently, and lean into the direction of travel
    const bob = Math.sin(time / 420);
    this.drone.y = HOVER_Y + Math.round(bob * 3);
    this.drone.angle = Phaser.Math.Clamp(diff * 0.12, -14, 14);
    this.glow.setScale(1 - bob * 0.12, 1);

    // Triggers: a place switches on as the drone gets close, then stays on
    for (const { sprite, x } of this.props) {
      if (Math.abs(x - this.guideX) < ZONE_GAP * 0.4 && Number(sprite.frame.name) !== 1) {
        sprite.setFrame(1);
        this.tweens.add({ targets: sprite, alpha: { from: 0.35, to: 1 }, duration: 90, repeat: 2 });
      }
    }

    let count = this.collected;
    for (const chip of this.chips) {
      if (chip.collected || Math.abs(chip.x - this.guideX) > 10) continue;
      chip.collected = true;
      count += 1;
      this.tweens.killTweensOf(chip.sprite);
      this.tweens.add({ targets: chip.sprite, y: chip.sprite.y - 40, alpha: 0, scale: 0.8, duration: 450 });
    }
    if (count !== this.collected) {
      this.collected = count;
      this.events_.onCollect(count, this.chips.length);
    }

    const zone = Phaser.Math.Clamp(Math.round((this.guideX - FIRST_X) / ZONE_GAP), 0, zones.length - 1);
    if (zone !== this.zone) {
      this.zone = zone;
      this.events_.onZone(zone);
    }
    this.place();
  }
}
