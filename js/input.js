window.Aeolian = window.Aeolian || {};

Aeolian.Input = (function () {
  const keys = Object.create(null);
  const justPressed = Object.create(null);
  const touch = {
    left: false,
    right: false,
    jump: false,
    sail: false
  };
  let touchJumpPrev = false;

  const BLOCKED_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "Space"
  ]);

  function onKeyDown(e) {
    if (BLOCKED_KEYS.has(e.code)) {
      e.preventDefault();
    }
    if (!keys[e.code]) {
      justPressed[e.code] = true;
    }
    keys[e.code] = true;
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  function onBlur() {
    for (const k in keys) keys[k] = false;
    for (const k in justPressed) justPressed[k] = false;
    touch.left = touch.right = touch.jump = touch.sail = false;
    touchJumpPrev = false;
  }

  function bindTouchButton(id, prop) {
    const el = document.getElementById(id);
    if (!el) return;

    const down = (e) => {
      e.preventDefault();
      touch[prop] = true;
      el.classList.add("active");
    };
    const up = (e) => {
      e.preventDefault();
      touch[prop] = false;
      el.classList.remove("active");
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
  }

  function init() {
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    bindTouchButton("touch-left", "left");
    bindTouchButton("touch-right", "right");
    bindTouchButton("touch-jump", "jump");
    bindTouchButton("touch-sail", "sail");
  }

  function getState() {
    const left = !!(keys.ArrowLeft || keys.KeyA || touch.left);
    const right = !!(keys.ArrowRight || keys.KeyD || touch.right);
    const jumpHeld = !!(keys.Space || keys.ArrowUp || keys.KeyW || touch.jump);
    const sailHeld = !!(
      keys.ShiftLeft ||
      keys.ShiftRight ||
      keys.KeyK ||
      touch.sail
    );
    const jumpPressed =
      !!(justPressed.Space || justPressed.ArrowUp || justPressed.KeyW) ||
      (touch.jump && !touchJumpPrev);

    return {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jumpHeld,
      jumpPressed,
      sailHeld,
      restartPressed: !!justPressed.KeyR,
      pausePressed: !!(justPressed.KeyP || justPressed.Escape),
      mutePressed: !!justPressed.KeyM
    };
  }

  function endFrame() {
    for (const k in justPressed) {
      justPressed[k] = false;
    }
    touchJumpPrev = touch.jump;
  }

  return { init, getState, endFrame };
})();
