import Phaser from 'phaser';
import { ExplorationScene } from './presentation/scenes/ExplorationScene';
import './styles.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaser-root',
  width: 960,
  height: 600,
  backgroundColor: '#0d111b',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [ExplorationScene],
};

new Phaser.Game(config);
