/**
 * machine.ts — the central decision machine (State layer brain).
 *
 * One finite-state machine owns every user-facing mode of the studio. Nothing
 * else holds authority: components send events, the machine transitions, and the
 * renderer/physics/cinematics all read back from its snapshot. This is the
 * "central XState machine" the architecture is organised around — illegal states
 * are unrepresentable because the only way to reach `sequencing` is the play
 * event, and the only way to flip finish is the action.
 *
 *   whole ──explode.toggle──▶ exploded
 *     ▲                          │
 *     └──────explode.toggle──────┘
 *   whole/exploded ──sequence.play──▶ sequencing ──sequence.done──▶ exploded
 *
 * `finish` lives in context (orthogonal to assembly) and flips through the
 * closed `Finish` set via a total rotation.
 */
import { assign, setup } from 'xstate';
import { type Finish, next } from '../domain/finish';

export type StudioContext = { finish: Finish };

export type StudioEvent =
  | { type: 'finish.toggle' }
  | { type: 'finish.set'; finish: Finish }
  | { type: 'explode.toggle' }
  | { type: 'sequence.play' }
  | { type: 'sequence.done' };

export const studioMachine = setup({
  types: {} as { context: StudioContext; events: StudioEvent },
  actions: {
    flipFinish: assign({ finish: ({ context }) => next(context.finish) }),
    setFinish: assign({ finish: ({ event }) => (event.type === 'finish.set' ? event.finish : 'black') })
  }
}).createMachine({
  id: 'studio',
  context: { finish: 'black' },
  // Finish is orthogonal to the assembly mode — handled at the root.
  on: {
    'finish.toggle': { actions: 'flipFinish' },
    'finish.set': { actions: 'setFinish' }
  },
  initial: 'whole',
  states: {
    whole: {
      on: { 'explode.toggle': 'exploded', 'sequence.play': 'sequencing' }
    },
    exploded: {
      on: { 'explode.toggle': 'whole', 'sequence.play': 'sequencing' }
    },
    sequencing: {
      // The cinematic camera flies while the device holds exploded.
      on: { 'sequence.done': 'exploded', 'explode.toggle': 'whole' }
    }
  }
});

export type AssemblyMode = 'whole' | 'exploded' | 'sequencing';
