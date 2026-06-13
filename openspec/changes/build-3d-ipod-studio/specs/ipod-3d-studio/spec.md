# ipod-3d-studio

## ADDED Requirements

### Requirement: Dimensional fidelity to the iPod classic 6G
The 3D device SHALL be a pure projection of the canonical millimetre spec
(`IPOD_CLASSIC_MM`: body 61.8 × 103.5 × 10.5 mm, r 6.4; screen 52 × 39.5 mm,
24.7 mm from top; wheel Ø38 mm, button Ø13.7 mm), via a single `mm → world`
scale. No view may hand-tune geometry.

#### Scenario: Body and face match the drawing
- **WHEN** the device renders in `/3d`
- **THEN** the body aspect, screen aperture placement, and click-wheel diameter
  match the same tokens the `/2d` view reads, to within rounding.

#### Scenario: 2D and 3D share one source
- **WHEN** a millimetre value in `spec.ts` changes
- **THEN** both `/3d` and `/2d` reflect the change without further edits.

### Requirement: WebGPU rendering with fallback
The studio SHALL render through `WebGPURenderer` from `three/webgpu`, and SHALL
fall back to a WebGL backend when `navigator.gpu` is absent, via one code path.

#### Scenario: WebGPU present
- **WHEN** the browser exposes `navigator.gpu`
- **THEN** the scene renders on the WebGPU backend and the UI reports `WebGPU`.

#### Scenario: WebGPU absent
- **WHEN** `navigator.gpu` is unavailable
- **THEN** the same renderer runs on WebGL (`forceWebGL`) and the scene still draws.

### Requirement: WASM-driven exploded assembly
Per-part explode motion SHALL be integrated in WebAssembly. A spring field SHALL
advance one progress value per part toward its target each frame; the renderer
SHALL lerp each part `rest → blown` by that progress.

#### Scenario: Explode
- **WHEN** the user triggers explode
- **THEN** every part springs from its rest pose to its blown pose along a
  diagonal cascade, and each part is visible (no part fully occluded by another).

#### Scenario: Assemble
- **WHEN** the user triggers assemble from the exploded state
- **THEN** every part springs back to its rest pose and the device reads as whole.

#### Scenario: Shell ghosts when blown
- **WHEN** the assembly is exploded
- **THEN** the aluminium shell becomes translucent so the internal parts read
  through it, and returns to opaque when whole.

### Requirement: Central state machine authority
A single XState machine SHALL own finish and assembly mode. UI components SHALL
NOT hold their own copies of this state; they SHALL send events and read the
machine snapshot.

#### Scenario: Finish toggle
- **WHEN** the user toggles finish
- **THEN** the machine rotates through the closed `Finish` set and every surface
  updates from the new finish record.

#### Scenario: Debuggable
- **WHEN** the user opens the inspector in development
- **THEN** machine events and transitions are observable in a time-travel panel.

### Requirement: Readable, non-overlapping callouts
Each exploded part SHALL carry a labelled callout anchored to it. Callouts SHALL
fade in only when exploded and SHALL NOT overlap each other at the default framing.

#### Scenario: Labels in exploded view
- **WHEN** the device is exploded at the default camera
- **THEN** each part's label and sub-label are legible and visually separated.

### Requirement: Toggleable cinematic layer
Theatre.js SHALL be integrated for an authorable look and camera sequence, and its
editor SHALL be hidden by default and toggleable on demand so it never overlaps
the stage.

#### Scenario: Editor off by default
- **WHEN** `/3d` first loads
- **THEN** the Theatre editor is hidden and the toggle reads off.

#### Scenario: Toggle the editor
- **WHEN** the user toggles Theatre on
- **THEN** the editor appears; toggling off hides it again.

### Requirement: Two routes
The app SHALL expose `/3d` (focus) and `/2d`, both reachable from a navigation
control and from the landing page.

#### Scenario: Navigate between views
- **WHEN** the user selects 2D or 3D in the nav
- **THEN** the corresponding route renders the same device from the same spec.
