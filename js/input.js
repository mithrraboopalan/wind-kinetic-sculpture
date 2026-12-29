window.Aeolian = window.Aeolian || {};

Aeolian.Input = (function () {
  const keys = Object.create(null);
  const justPressed = Object.create(null);
  const touch = {
    left: false,
    right: false,
    jump: false,
    glide: false,
    gust: false,
    flash: false
  };
  let touchJumpPrev = false;
  let touchGustPrev = false;
  let touchFlashPrev = false;
  let pendingTap = null;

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
    touch.left = touch.right = touch.jump = touch.glide = touch.gust = touch.flash = false;
    touchJumpPrev = false;
    touchGustPrev = false;
    touchFlashPrev = false;
    pendingTap = null;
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
    bindTouchButton("touch-sail", "glide");
    bindTouchButton("touch-gust", "gust");
    bindTouchButton("touch-flash", "flash");

    // Tap directly on the canvas to flash near a gear mechanism
    const canvas = document.getElementById("gameCanvas");
    if (canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" || e.button === 0) {
          const rect = canvas.getBoundingClientRect();
          pendingTap = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
          };
        }
      });
    }
  }

  function getState() {
    const left = !!(keys.ArrowLeft || keys.KeyA || touch.left);
    const right = !!(keys.ArrowRight || keys.KeyD || touch.right);
    const jumpHeld = !!(keys.Space || keys.ArrowUp || keys.KeyW || touch.jump);
    const glideHeld = !!(jumpHeld || touch.glide);
    const gustHeld = !!(keys.KeyE || keys.ShiftLeft || keys.ShiftRight || touch.gust);

    const jumpPressed =
      !!(justPressed.Space || justPressed.ArrowUp || justPressed.KeyW) ||
      (touch.jump && !touchJumpPrev);
    const flashPressed =
      !!justPressed.Space ||
      (touch.flash && !touchFlashPrev) ||
      !!pendingTap;
    const gustPressed =
      !!(justPressed.KeyE || justPressed.ShiftLeft || justPressed.ShiftRight) ||
      (touch.gust && !touchGustPrev);

    return {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jumpHeld,
      jumpPressed,
      glideHeld,
      sailHeld: !!(keys.ShiftLeft || keys.ShiftRight || touch.glide),
      flashPressed,
      flashTap: pendingTap,
      gustPressed,
      gustHeld,
      resetPressed: !!justPressed.KeyR,
      restartPressed: !!justPressed.KeyR,
      pausePressed: !!(justPressed.Escape || justPressed.KeyP),
      mutePressed: !!justPressed.KeyM
    };
  }

  function endFrame() {
    for (const k in justPressed) {
      justPressed[k] = false;
    }
    touchJumpPrev = touch.jump;
    touchGustPrev = touch.gust;
    touchFlashPrev = touch.flash;
    pendingTap = null;
  }

  return { init, getState, endFrame };
})();
