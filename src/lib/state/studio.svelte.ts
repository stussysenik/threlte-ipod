/**
 * studio.svelte.ts — the runes bridge over the XState actor.
 *
 * Wraps the central machine in a single reactive snapshot so Svelte components
 * read state through `$derived`-friendly getters and write through `send()`.
 * In dev it attaches the Stately inspector — the Redux-DevTools-equivalent
 * time-travel / event-log panel — lazily, so a debug session is one click away
 * without opening a tab on every reload.
 */
import { browser, dev } from '$app/environment';
import { type Actor, createActor } from 'xstate';
import { type AssemblyState } from '../domain/assembly';
import { type Finish } from '../domain/finish';
import { type AssemblyMode, type StudioEvent, studioMachine } from './machine';

class Studio {
  #actor: Actor<typeof studioMachine>;
  /** The live machine snapshot, mirrored into a rune. */
  snap = $state(studioMachine.resolveState({ value: 'whole', context: { finish: 'black' } }));
  /** Whether the Stately inspector is currently attached. */
  debugging = $state(false);
  #inspect: ((e: unknown) => void) | undefined;

  constructor() {
    this.#actor = createActor(studioMachine);
    this.#actor.subscribe((s) => (this.snap = s));
    this.#actor.start();
    if (browser) (window as unknown as { studio: unknown }).studio = this.#actor;
  }

  send = (e: StudioEvent): void => this.#actor.send(e);

  get finish(): Finish {
    return this.snap.context.finish;
  }

  get mode(): AssemblyMode {
    return this.snap.value as AssemblyMode;
  }

  /** Parts settle to whole only in the whole state; everything else is open. */
  get assembly(): AssemblyState {
    return this.snap.value === 'whole' ? 'whole' : 'exploded';
  }

  get sequencing(): boolean {
    return this.snap.value === 'sequencing';
  }

  /**
   * Attach the Stately inspector and replay through a fresh actor so the whole
   * session is visible. Dev-only; dynamically imported to stay out of the bundle.
   */
  async openInspector(): Promise<void> {
    if (!browser || !dev || this.debugging) return;
    const { createBrowserInspector } = await import('@statelyai/inspect');
    const { inspect } = createBrowserInspector({ autoStart: true });
    this.#inspect = inspect as (e: unknown) => void;
    const finish = this.finish;
    this.#actor.stop();
    this.#actor = createActor(studioMachine, { inspect: this.#inspect, snapshot: undefined });
    this.#actor.subscribe((s) => (this.snap = s));
    this.#actor.start();
    if (finish !== 'black') this.#actor.send({ type: 'finish.set', finish });
    if (browser) (window as unknown as { studio: unknown }).studio = this.#actor;
    this.debugging = true;
  }
}

export const studio = new Studio();
