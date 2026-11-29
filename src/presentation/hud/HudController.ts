import type { WorldSnapshot } from '../../simulation/types';

export interface DebugTelemetry {
  readonly zoneId: string;
  readonly zoneName: string;
  readonly playerX: number;
  readonly playerY: number;
  readonly tileX: number;
  readonly tileY: number;
  readonly facing: string;
  readonly moving: boolean;
  readonly animKey: string;
  readonly cameraScrollX: number;
  readonly cameraScrollY: number;
  readonly nearbyInteractableId: string | null;
  readonly dialogueActive: boolean;
  readonly dialogueSpeaker: string | null;
  readonly dialoguePageIndex: number | null;
  readonly tick: number;
  readonly debugVisible: boolean;
}

declare global {
  interface Window {
    __TERRANOVIA_DEBUG__?: DebugTelemetry;
  }
}

export class HudController {
  private readonly zoneNameEl: HTMLElement;
  private readonly zoneTagEl: HTMLElement;
  private readonly interactHintEl: HTMLElement;
  private readonly debugPanelEl: HTMLElement;
  private readonly debugTextEl: HTMLElement;
  private readonly dialoguePanelEl: HTMLElement;
  private readonly dialogueSpeakerEl: HTMLElement;
  private readonly dialogueCiteEl: HTMLElement;
  private readonly dialogueBodyEl: HTMLElement;
  private readonly dialoguePageEl: HTMLElement;

  private debugVisible = true;

  constructor() {
    this.zoneNameEl = this.mustGet('zone-name');
    this.zoneTagEl = this.mustGet('zone-tag');
    this.interactHintEl = this.mustGet('interact-hint');
    this.debugPanelEl = this.mustGet('debug-panel');
    this.debugTextEl = this.mustGet('debug-text');
    this.dialoguePanelEl = this.mustGet('dialogue-panel');
    this.dialogueSpeakerEl = this.mustGet('dialogue-speaker');
    this.dialogueCiteEl = this.mustGet('dialogue-cite');
    this.dialogueBodyEl = this.mustGet('dialogue-body');
    this.dialoguePageEl = this.mustGet('dialogue-page');

    this.applyDebugVisibility();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) {
      throw new Error(`Missing HUD DOM element: #${id}`);
    }
    return el;
  }

  toggleDebug(): boolean {
    this.debugVisible = !this.debugVisible;
    this.applyDebugVisibility();
    return this.debugVisible;
  }

  isDebugVisible(): boolean {
    return this.debugVisible;
  }

  private applyDebugVisibility(): void {
    this.debugPanelEl.classList.toggle('hidden', !this.debugVisible);
  }

  sync(
    snapshot: WorldSnapshot,
    animKey: string,
    cameraScrollX: number,
    cameraScrollY: number,
  ): void {
    const { activeZone, player, nearbyInteractable, activeDialogue } = snapshot;

    this.zoneNameEl.textContent = activeZone.name;
    this.zoneTagEl.textContent = activeZone.displaySubtitle.toUpperCase();

    if (nearbyInteractable && !activeDialogue) {
      this.interactHintEl.textContent = `[E / Space] ${nearbyInteractable.promptLabel}`;
      this.interactHintEl.classList.remove('hidden');
    } else {
      this.interactHintEl.classList.add('hidden');
    }

    if (activeDialogue) {
      const pageText = activeDialogue.pages[activeDialogue.pageIndex] ?? '';
      this.dialogueSpeakerEl.textContent = activeDialogue.speaker;
      this.dialogueCiteEl.textContent = activeDialogue.sourceCite;
      this.dialogueBodyEl.textContent = pageText;
      this.dialoguePageEl.textContent = `Page ${activeDialogue.pageIndex + 1} / ${activeDialogue.pages.length}`;
      this.dialoguePanelEl.classList.remove('hidden');
    } else {
      this.dialoguePanelEl.classList.add('hidden');
    }

    const tileSize = activeZone.tileSizePx;
    const tileX = Math.floor(player.x / tileSize);
    const tileY = Math.floor(player.y / tileSize);

    if (this.debugVisible) {
      this.debugTextEl.textContent = [
        `Zone:   ${activeZone.id}`,
        `Pos:    (${player.x.toFixed(1)}, ${player.y.toFixed(1)}) px`,
        `Tile:   (${tileX}, ${tileY})`,
        `Facing: ${player.facing} (${player.moving ? 'WALK' : 'IDLE'})`,
        `Anim:   ${animKey}`,
        `Cam:    (${Math.round(cameraScrollX)}, ${Math.round(cameraScrollY)})`,
        `Tick:   ${snapshot.tick}`,
      ].join('\n');
    }

    window.__TERRANOVIA_DEBUG__ = {
      zoneId: activeZone.id,
      zoneName: activeZone.name,
      playerX: Number(player.x.toFixed(2)),
      playerY: Number(player.y.toFixed(2)),
      tileX,
      tileY,
      facing: player.facing,
      moving: player.moving,
      animKey,
      cameraScrollX: Number(cameraScrollX.toFixed(2)),
      cameraScrollY: Number(cameraScrollY.toFixed(2)),
      nearbyInteractableId: nearbyInteractable?.id ?? null,
      dialogueActive: activeDialogue !== null,
      dialogueSpeaker: activeDialogue?.speaker ?? null,
      dialoguePageIndex: activeDialogue ? activeDialogue.pageIndex : null,
      tick: snapshot.tick,
      debugVisible: this.debugVisible,
    };
  }
}
