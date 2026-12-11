# Task: sim (feat/sim) · port 3001
Goal: a drivable low-poly 3D car on a small road loop in the browser.
Owns: components/sim/**, app/drive/**
Build:
- World: flat ground, a rectangular road loop (two lanes, right-hand traffic, dashed center line) with 4 corners/turns, one 4-way intersection with a traffic light (cycles green→yellow→red), one stop sign, speed-limit signs (e.g. 40 and 60 km/h segments, min 20). Simple buildings/trees as boxes are optional.
- Car: box-based car, arcade physics (accelerate, brake, steer, friction), speed in km/h. Headlight-ish blinkers that flash on the car when signaling.
- Controls: keyboard (W/↑ throttle, S/↓ brake, A/D or ←/→ steer, Q left signal, E right signal, C cycle camera) AND on-screen touch buttons (pedals, steer left/right, signals, camera) for phones.
- Cameras: chase, driver seat, top-down, free orbit (drei OrbitControls). Switch with C or the button.
- Write everything to `useSim` (lib/sim/state.ts): speedKmh, position, heading, laneOffset, segment {id,minKmh,maxKmh,upcoming}, distanceToNext, lightState, controls, signal, camera; push SimEvents: `turn` (with the signal that was active during the last 30 m before the turn), `speeding`/`too_slow` (debounced, max 1 per 3 s), `lane_departure` (|laneOffset|>1.5, debounced), `stop_sign` (stopped = speed < 2 km/h within 8 m before the line), `red_light` (crossed while red), `lap_complete`.
- `/drive` page: full-screen canvas + a small speedometer + current camera name. Leave a `{/* LESSON_HUD */}` comment slot where the lesson overlay will go.
Acceptance: open http://localhost:3001/drive → drive a full lap with keyboard; blinkers flash with Q/E; C cycles all 4 cameras; speed shows km/h; no console errors. Touch buttons visible and clickable.
