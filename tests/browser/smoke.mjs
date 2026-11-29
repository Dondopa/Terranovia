import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const CHROME_PATH = process.env.CHROME_BIN ?? '/usr/bin/google-chrome';
const SCREENSHOT_DIR = process.env.SMOKE_SCREENSHOT_DIR ?? '';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await sleep(200);
  }
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

async function getDebug(page) {
  return page.evaluate(() => window.__TERRANOVIA_DEBUG__);
}

async function holdKeys(page, keys, durationMs) {
  for (const k of keys) {
    await page.keyboard.down(k);
  }
  await sleep(durationMs);
  for (const k of keys) {
    await page.keyboard.up(k);
  }
}

async function waitForDebug(page, predicateFn, arg, timeoutMs = 4000) {
  await page.waitForFunction(predicateFn, arg, { timeout: timeoutMs });
  return getDebug(page);
}

async function run() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Chrome executable not found at ${CHROME_PATH}`);
  }

  const hardTimeout = setTimeout(() => {
    console.error('Smoke test exceeded 45s timeout');
    process.exit(1);
  }, 45000);
  hardTimeout.unref();

  const viteBin = path.resolve(process.cwd(), 'node_modules/.bin/vite');
  const server = spawn(viteBin, ['--port', String(PORT), '--strictPort'], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverLogs = '';
  server.stdout.on('data', (d) => {
    serverLogs += d.toString();
  });
  server.stderr.on('data', (d) => {
    serverLogs += d.toString();
  });

  let browser;
  try {
    console.log('[smoke] Waiting for Vite dev server...');
    await waitForServer(BASE_URL);

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
      ],
    });

    const page = await browser.newPage({ viewport: { width: 1024, height: 700 } });
    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('#phaser-root canvas');
    await page.waitForFunction(() => Boolean(window.__TERRANOVIA_DEBUG__));

    const initial = await getDebug(page);
    assert.equal(initial.zoneId, 'eternal_font_courts', 'Initial zone should be eternal_font_courts');
    assert.equal(initial.facing, 'N');
    assert.equal(initial.animKey, 'player-idle-N');
    console.log('[smoke] 1. Initial load OK');

    // 1. Cardinal & diagonal movement + directional animations
    const startX = initial.playerX;
    await page.keyboard.down('KeyD');
    await sleep(450);
    const midEast = await getDebug(page);
    await page.keyboard.up('KeyD');
    await sleep(120);
    const afterEast = await getDebug(page);

    assert.ok(midEast.playerX > startX + 10, `Expected east movement, got ${midEast.playerX} from ${startX}`);
    assert.equal(midEast.facing, 'E');
    assert.equal(midEast.animKey, 'player-walk-E');
    assert.equal(afterEast.animKey, 'player-idle-E');

    // Diagonal SW movement
    await page.keyboard.down('KeyA');
    await page.keyboard.down('KeyS');
    await sleep(300);
    const midSw = await getDebug(page);
    await page.keyboard.up('KeyA');
    await page.keyboard.up('KeyS');
    assert.equal(midSw.facing, 'SW');
    assert.equal(midSw.animKey, 'player-walk-W');
    console.log('[smoke] 2. Cardinal/diagonal movement & animations OK');

    // 2. Collision against Eternal Font basin
    for (let i = 0; i < 10 && (await getDebug(page)).playerX > 635; i += 1) {
      await holdKeys(page, ['KeyA'], 100);
    }
    for (let i = 0; i < 10 && (await getDebug(page)).playerX < 615; i += 1) {
      await holdKeys(page, ['KeyD'], 100);
    }
    let prevY = (await getDebug(page)).playerY;
    for (let i = 0; i < 25; i += 1) {
      await holdKeys(page, ['KeyW'], 220);
      const curY = (await getDebug(page)).playerY;
      if (Math.abs(curY - prevY) < 0.01 && curY <= 500) {
        break;
      }
      prevY = curY;
    }
    const beforePush = await getDebug(page);
    await holdKeys(page, ['KeyW'], 350);
    const atFont = await getDebug(page);
    assert.ok(
      atFont.playerY >= 490 && atFont.playerY <= 500,
      `Player should stop cleanly at Eternal Font collider, got y=${atFont.playerY}`,
    );
    assert.equal(
      atFont.playerY,
      beforePush.playerY,
      'Continuing to press North into collider must not clip through',
    );
    console.log('[smoke] 3. Collision against Eternal Font OK');

    // Inspect Eternal Font landmark
    assert.equal(atFont.nearbyInteractableId, 'landmark_eternal_font');
    await page.keyboard.press('KeyE');
    const fontDlg = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === true);
    assert.equal(fontDlg.dialogueActive, true);
    assert.equal(await page.textContent('#dialogue-speaker'), 'The Eternal Font');
    await page.keyboard.press('Escape');
    const afterFontClose = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === false);
    assert.equal(afterFontClose.dialogueActive, false);

    // 3. NPC interaction with Courtyard Proctor (10.5*48=504, 11.5*48=552)
    await holdKeys(page, ['KeyS'], 700);
    for (let i = 0; i < 15; i += 1) {
      const cur = await getDebug(page);
      if (cur.nearbyInteractableId === 'npc_courtyard_proctor') {
        break;
      }
      await holdKeys(page, ['KeyA'], 150);
    }
    const nearProctor = await getDebug(page);
    assert.equal(nearProctor.nearbyInteractableId, 'npc_courtyard_proctor');
    const hintVisible = await page.evaluate(
      () => !document.getElementById('interact-hint')?.classList.contains('hidden'),
    );
    assert.equal(hintVisible, true, 'Interaction prompt should be visible near NPC');

    await page.keyboard.press('KeyE');
    const npcDlg1 = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === true);
    assert.equal(npcDlg1.dialogueActive, true);
    assert.equal(npcDlg1.dialoguePageIndex, 0);
    await page.keyboard.press('Space');
    const npcDlg2 = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialoguePageIndex === 1);
    assert.equal(npcDlg2.dialoguePageIndex, 1);
    await page.keyboard.press('Space');
    await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialoguePageIndex === 2);
    await page.keyboard.press('Space');
    const npcClosed = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === false);
    assert.equal(npcClosed.dialogueActive, false);
    console.log('[smoke] 4. Landmark & NPC interaction OK');

    if (SCREENSHOT_DIR) {
      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'm1-font-courts.png') });
    }

    // 4. Camera tracking + Map Transition West -> Tempus Crucible Approach
    // Step South-West to clear Proctor's collider, then align Y into open archway band [380..470]
    await holdKeys(page, ['KeyS'], 500);
    await holdKeys(page, ['KeyA'], 900);
    await page.keyboard.down('KeyW');
    for (let i = 0; i < 30; i += 1) {
      await sleep(120);
      if ((await getDebug(page)).playerY <= 465) {
        break;
      }
    }
    await page.keyboard.up('KeyW');
    const camBefore = await getDebug(page);

    await page.keyboard.down('KeyA');
    for (let i = 0; i < 60; i += 1) {
      await sleep(150);
      const cur = await getDebug(page);
      if (cur.zoneId === 'tempus_crucible_approach') {
        break;
      }
    }
    await page.keyboard.up('KeyA');
    const inTempus = await getDebug(page);
    assert.equal(
      inTempus.zoneId,
      'tempus_crucible_approach',
      `Should transition to tempus_crucible_approach (at x=${inTempus.playerX}, y=${inTempus.playerY})`,
    );
    assert.equal(inTempus.facing, 'W');
    assert.ok(
      initial.cameraScrollX > 50,
      `Expected initial cameraScrollX > 50 at center courtyard, got ${initial.cameraScrollX}`,
    );
    assert.ok(
      camBefore.cameraScrollX < initial.cameraScrollX,
      `Expected camera to track player westward (${camBefore.cameraScrollX} < ${initial.cameraScrollX})`,
    );
    console.log('[smoke] 5. Camera tracking & transition to Tempus Crucible Approach OK');

    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'm1-tempus-approach.png') });
    }

    // 5. Walk West in Tempus to interact with Training Yard Proctor (10.5*48=504, 7*48=336), then return East
    for (let i = 0; i < 20; i += 1) {
      const cur = await getDebug(page);
      if (cur.nearbyInteractableId === 'npc_crucible_warden') {
        break;
      }
      await holdKeys(page, ['KeyA'], 180);
    }
    const nearWarden = await getDebug(page);
    assert.equal(nearWarden.nearbyInteractableId, 'npc_crucible_warden');

    await page.keyboard.press('KeyE');
    const wardenDlg = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === true);
    assert.equal(wardenDlg.dialogueActive, true);
    assert.equal(await page.textContent('#dialogue-speaker'), 'Training Yard Proctor [Provisional]');
    await page.keyboard.press('Escape');
    const wardenClosed = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.dialogueActive === false);
    assert.equal(wardenClosed.dialogueActive, false);

    await page.keyboard.down('KeyD');
    for (let i = 0; i < 60; i += 1) {
      await sleep(150);
      const cur = await getDebug(page);
      if (cur.zoneId === 'eternal_font_courts') {
        break;
      }
    }
    await page.keyboard.up('KeyD');
    const returned = await getDebug(page);
    assert.equal(
      returned.zoneId,
      'eternal_font_courts',
      `Should transition back to eternal_font_courts (at x=${returned.playerX}, y=${returned.playerY})`,
    );
    assert.equal(returned.facing, 'E');
    console.log('[smoke] 6. Tempus NPC interaction & return transition OK');

    // 6. Debug HUD toggle via F3
    await page.keyboard.press('F3');
    const debugHidden = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.debugVisible === false);
    assert.equal(debugHidden.debugVisible, false);
    await page.keyboard.press('F3');
    const debugShown = await waitForDebug(page, () => window.__TERRANOVIA_DEBUG__?.debugVisible === true);
    assert.equal(debugShown.debugVisible, true);
    console.log('[smoke] 7. Debug HUD toggle OK');

    assert.deepEqual(errors, [], `Expected zero browser errors, got: ${errors.join('; ')}`);
    console.log('Browser smoke test PASSED.');
  } finally {
    clearTimeout(hardTimeout);
    if (browser) {
      await browser.close();
    }
    server.kill('SIGTERM');
    await sleep(200);
    if (!server.killed) {
      server.kill('SIGKILL');
    }
    if (process.env.DEBUG_SERVER_LOGS === '1') {
      console.log(serverLogs);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
