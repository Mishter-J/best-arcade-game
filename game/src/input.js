// Lumen Harvest — keyboard and mouse, sampled once per frame.
function lhCreateInput(canvas) {
  const input = {
    keys: new Set(),
    mouseX: LH_WIDTH / 2,
    mouseY: LH_HEIGHT - 90,
    mouseSeen: false,
    dashQueued: false,
    startQueued: false,
    restartQueued: false,
    pauseQueued: false,
    muteQueued: false,
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * LH_WIDTH;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * LH_HEIGHT;
    input.mouseSeen = true;
  }

  canvas.addEventListener('mousemove', toGameCoords);
  canvas.addEventListener('mousedown', (event) => {
    toGameCoords(event);
    input.dashQueued = true;
    input.startQueued = true;
  });
  canvas.addEventListener('touchstart', (event) => {
    if (event.touches.length > 0) toGameCoords(event.touches[0]);
    input.dashQueued = true;
    input.startQueued = true;
    event.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (event) => {
    if (event.touches.length > 0) toGameCoords(event.touches[0]);
    event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    input.keys.add(code);
    if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') input.dashQueued = true;
    if (code === 'Enter') input.startQueued = true;
    if (code === 'KeyR') input.restartQueued = true;
    if (code === 'KeyP' || code === 'Escape') input.pauseQueued = true;
    if (code === 'KeyM') input.muteQueued = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });

  input.axisX = function axisX() {
    let x = 0;
    if (input.keys.has('ArrowLeft') || input.keys.has('KeyA')) x -= 1;
    if (input.keys.has('ArrowRight') || input.keys.has('KeyD')) x += 1;
    return x;
  };
  input.axisY = function axisY() {
    let y = 0;
    if (input.keys.has('ArrowUp') || input.keys.has('KeyW')) y -= 1;
    if (input.keys.has('ArrowDown') || input.keys.has('KeyS')) y += 1;
    return y;
  };
  input.takeDash = function takeDash() {
    const taken = input.dashQueued;
    input.dashQueued = false;
    return taken;
  };
  input.takeStart = function takeStart() {
    const taken = input.startQueued;
    input.startQueued = false;
    return taken;
  };
  input.takeRestart = function takeRestart() {
    const taken = input.restartQueued;
    input.restartQueued = false;
    return taken;
  };
  input.takePause = function takePause() {
    const taken = input.pauseQueued;
    input.pauseQueued = false;
    return taken;
  };
  input.takeMute = function takeMute() {
    const taken = input.muteQueued;
    input.muteQueued = false;
    return taken;
  };
  return input;
}
