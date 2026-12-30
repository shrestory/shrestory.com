import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';
import type { Shape } from './shapes.ts';
import type { Scene, Stage } from './stage.ts';

const COLORS = 7;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Follows the scrolling and tells the stage what to draw. The element holds a canvas and parts with `data-shape`; `data-side` moves
 * the shape beside the text, `data-lit` turns the lights on, and the part's colors --c0 to --c6 paint the pieces.
 *
 * It only draws when something changes, so a page that nobody scrolls costs nothing. Without scripts or WebGL the page is complete,
 * only without the film. Visitors who want less motion see the shapes change at once.
 */
@Directive({ selector: '[appFilm]' })
export class Film {
  /** Which part is on the screen. */
  readonly shown = output<number>();

  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private stage: Stage | null = null;
  private parts: HTMLElement[] = [];
  private scenes: Scene[] = [];
  private start: Scene | null = null;
  /** How far the pieces are from the delivery to the first shape. */
  private opening = 0;
  private place = -1;
  private current = -1;
  private readonly pointer = { x: 0, y: 0, turn: 0, tilt: 0 };
  private last = 0;
  private frame = 0;
  private isSeen = false;
  private isCalm = false;
  private late = 0;

  constructor() {
    const ending = inject(DestroyRef);
    afterNextRender(() => {
      const stop = new AbortController();
      ending.onDestroy(() => {
        stop.abort();
        cancelAnimationFrame(this.frame);
        this.stage?.end();
        this.stage = null;
      });
      void this.begin(stop.signal);
    });
  }

  private async begin(signal: AbortSignal): Promise<void> {
    this.parts = [...this.root.querySelectorAll<HTMLElement>('[data-shape]')];
    addEventListener('scroll', () => this.wake(), { signal, passive: true });
    const canvas = this.root.querySelector('canvas')!;
    const { Stage } = await import('./stage.ts');
    if (signal.aborted) return;
    try {
      this.stage = new Stage(canvas);
    } catch {
      this.root.classList.add('still');
      return;
    }

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const read = () => {
      this.isCalm = calm.matches || document.documentElement.dataset['effects'] === 'off';
      if (this.isCalm) this.opening = 1;
      this.scenes = this.parts.map((part) => this.sceneOf(part));
      this.start = { ...this.scenes[0]!, shape: 'delivery' };
      this.wake();
    };
    // Someone who comes back to the middle of the page does not need the beginning.
    if (this.wanted() > 0.02) this.opening = 1;
    read();
    calm.addEventListener('change', read, { signal });
    dark.addEventListener('change', read, { signal });
    const looks = new MutationObserver(read);
    looks.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'data-effects', 'style'] });
    const seen = new IntersectionObserver(([entry]) => {
      this.isSeen = entry!.isIntersecting;
      this.wake();
    });
    seen.observe(this.root);
    const size = new ResizeObserver(() => this.wake());
    size.observe(canvas);
    document.addEventListener('visibilitychange', () => this.wake(), { signal });
    addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch' || this.isCalm) return;
        this.pointer.x = event.clientX / innerWidth - 0.5;
        this.pointer.y = event.clientY / innerHeight - 0.5;
        this.wake();
      },
      { signal, passive: true },
    );
    canvas.addEventListener('webglcontextlost', () => {
      if (signal.aborted) return;
      this.stage = null;
      this.root.classList.add('still');
    }, { signal });
    signal.addEventListener('abort', () => [looks, seen, size].forEach((one) => one.disconnect()));
    this.root.classList.add('playing');
  }

  /** The browser works out the colors of the theme, whatever they are written as. */
  private sceneOf(part: HTMLElement): Scene {
    const paint = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
    const probe = part.appendChild(document.createElement('i'));
    probe.hidden = true;
    const colors = new Float32Array(COLORS * 3);
    for (let i = 0; i < COLORS; i++) {
      probe.style.color = `var(--c${i})`;
      paint.fillStyle = getComputedStyle(probe).color;
      paint.fillRect(0, 0, 1, 1);
      const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
      colors.set([r!, g!, b!].map((value) => (value / 255) ** 2.2), i * 3);
    }
    probe.remove();
    return { shape: part.dataset['shape'] as Shape, side: Number(part.dataset['side'] ?? 0), lit: Number(part.dataset['lit'] ?? 0), colors };
  }

  /** 2.5 is halfway from the third shape to the fourth. A shape changes while its part comes in from below. */
  private wanted(): number {
    return this.parts.slice(1).reduce((sum, part) => sum + clamp((innerHeight * 0.92 - part.getBoundingClientRect().top) / (innerHeight * 0.78)), 0);
  }

  /** How much of a part has gone by, from 0 to 1. The shape turns slowly with it. */
  private gone(index: number): number {
    const rect = this.parts[index]?.getBoundingClientRect();
    return rect ? clamp(-rect.top / Math.max(1, rect.height)) : 0;
  }

  private wake(): void {
    this.tell();
    if (this.frame || !this.stage || !this.isSeen || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.play(now));
  }

  private tell(): void {
    const middle = innerHeight * 0.5;
    const index = Math.max(0, this.parts.findLastIndex((part) => part.getBoundingClientRect().top <= middle));
    if (index === this.current) return;
    this.current = index;
    this.shown.emit(index);
  }

  /** On a slow graphics card, first the picture gets simpler, and then the shapes change without moving. */
  private watch(milliseconds: number): void {
    if (this.isCalm || !this.stage) return;
    this.late = milliseconds > 42 ? this.late + 1 : Math.max(0, this.late - 0.5);
    if (this.late < 8) return;
    this.late = 0;
    if (this.stage.sharpness > 1) this.stage.sharpness = 1;
    else if (this.stage.hasShadows) this.stage.hasShadows = false;
    else {
      this.isCalm = true;
      this.opening = 1;
    }
  }

  private play(now: number): void {
    this.frame = 0;
    if (!this.stage || !this.isSeen || document.hidden) return;
    const passed = Math.min(0.05, Math.max(0, now - this.last) / 1000);
    this.watch(now - this.last);
    this.last = now;

    const target = this.isCalm ? Math.round(this.wanted()) : this.wanted();
    this.place = this.place < 0 || this.isCalm ? target : this.place + (target - this.place) * (1 - Math.exp(-passed * 8));
    if (Math.abs(target - this.place) < 0.0008) this.place = target;
    if (this.opening < 1) this.opening = this.place > 0.02 ? 1 : Math.min(1, this.opening + passed / 2.4);

    const { pointer } = this;
    const [turn, tilt] = this.isCalm ? [0, 0] : [pointer.x * 0.36, pointer.y * 0.14];
    pointer.turn += (turn - pointer.turn) * (1 - Math.exp(-passed * 5));
    pointer.tilt += (tilt - pointer.tilt) * (1 - Math.exp(-passed * 5));

    const first = Math.min(Math.floor(this.place), this.scenes.length - 1);
    const isOpening = this.opening < 1;
    const from = isOpening ? this.start! : this.scenes[first]!;
    const to = isOpening ? this.scenes[0]! : (this.scenes[first + 1] ?? from);
    const way = isOpening ? this.opening : to === from ? 0 : this.place - first;
    const drift = this.isCalm ? 0 : 0.4 * (this.gone(first) * (1 - way) + this.gone(first + 1) * way) - 0.12;
    this.stage.draw({ from, to, way, turn: drift + pointer.turn, tilt: pointer.tilt });

    const isMoving = isOpening || this.place !== target || Math.abs(turn - pointer.turn) + Math.abs(tilt - pointer.tilt) > 0.0008;
    if (isMoving) this.frame = requestAnimationFrame((next) => this.play(next));
    else for (const next of [first + 1, first + 2]) if (this.scenes[next]) this.stage.prepare(this.scenes[next].shape);
  }
}
