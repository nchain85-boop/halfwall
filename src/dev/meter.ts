import type { Stage } from '../scene/stage';

/** A speed readout for trying the site on a real phone. Only loaded when the address has ?test in it. */
export function meter(stage: Stage) {
  const box = document.createElement('button'), gaps: number[] = [], inner = stage.onFrame;
  box.type = 'button'; box.title = 'Tap to start counting again';
  box.style.cssText = 'position:absolute;left:10px;top:140px;padding:8px 12px;border:0;border-radius:10px;background:#17261f;color:#fff;font:600 14px/1.45 system-ui;text-align:left;white-space:pre;z-index:5';
  document.querySelector('#app')!.append(box);
  let last = 0, shown = 0, worst = 0, was = false;
  const show = () => {
    const s = [...gaps].sort((a, b) => a - b), mid = s[s.length >> 1], slow = s[Math.floor(s.length * 0.95)];
    const c = stage.renderer.domElement;
    box.textContent = `${mid ? Math.round(1000 / mid) : '–'} fps, slow moments ${slow ? Math.round(1000 / slow) : '–'} fps\nworst pause ${Math.round(worst)} ms\n${stage.quality}, ${c.width} × ${c.height}`;
  };
  box.addEventListener('click', () => { gaps.length = 0; worst = 0; was = false; show(); });
  stage.onFrame = (dt) => {
    const now = performance.now(), moving = (stage as unknown as { n: number }).n === 0, busy = inner(dt);
    // Only frames in the middle of movement count, dragging included, not the rests between.
    if (was && moving && now - last < 1500) { gaps.push(now - last); worst = Math.max(worst, now - last); if (gaps.length > 600) gaps.shift(); }
    was = moving; last = now;
    if (now - shown > 400) { shown = now; show(); }
    return busy;
  };
  show();
}
