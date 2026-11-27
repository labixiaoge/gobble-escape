// Gobble Escape — deterministic screenshot states. The game reads ?shot=
// and ?seed= from the URL; each shot poses one screen of the game so the
// screenshots are real renders of this code, not mock-ups:
//   ?shot=start  — title screen over the farm
//   ?shot=play   — mid-run: turkey jumping an oven, farmer close, HUD live
//   ?shot=end    — caught end screen
//   ?shot=escape — escaped end screen with the pardon
export function shotFromUrl(url) {
  const q = new URLSearchParams(url.search);
  const shot = q.get('shot');
  if (!shot) return null;
  const seed = Number(q.get('seed') || '1');
  return { shot, seed: Number.isFinite(seed) ? seed : 1 };
}

// Pose a world for a screenshot. Returns the screen the loop should show.
export function poseForShot(world, shot, seed) {
  if (shot === 'start') {
    world.reset(seed);
    return 'title';
  }
  if (shot === 'play') {
    world.reset(seed);
    // Run the world forward so the track is populated and the turkey is
    // mid-jump over an oven with the farmer breathing down its neck.
    const fakeInput = { takeJump: () => false, slideHeld: false };
    const silent = { jump() {}, doubleJump() {}, corn() {}, feather() {}, hit() {}, steps() {}, escape() {}, caught() {} };
    for (let i = 0; i < 340; i++) world.update(1 / 60, fakeInput, silent);
    world.turkey.vy = -500;
    world.turkey.y = world.turkey.y - 60;
    world.farmerGap = 96;
    world.score = 1240;
    world.distanceM = 412;
    world.lives = 2;
    world.corn = 6;
    return 'play';
  }
  if (shot === 'end') {
    world.reset(seed);
    world.score = 860;
    world.distanceM = 287;
    world.corn = 4;
    world.lives = 0;
    world.caught = true;
    return 'caught';
  }
  if (shot === 'escape') {
    world.reset(seed);
    world.score = 2480;
    world.distanceM = 1500;
    world.corn = 11;
    world.feathers = 2;
    world.escaped = true;
    return 'escaped';
  }
  return 'title';
}
