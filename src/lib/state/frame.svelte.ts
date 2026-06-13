/**
 * frame.svelte.ts — the live auto-fit transform, shared across the scene.
 *
 * The Device rig computes the fit each frame (it owns the camera + viewport
 * read) and writes it here; the Stage's contact shadow reads it so the ground
 * tracks the model as it scales and recentres. One source, no prop threading.
 */
export const frame = $state({ scale: 1, centerY: 0 });
