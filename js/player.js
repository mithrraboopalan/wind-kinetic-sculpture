window.Aeolian = window.Aeolian || {};

Aeolian.Player = (function () {
  const WIDTH = 28;
  const HEIGHT = 42;
  const GRAVITY = 1280;
  const MAX_FALL = 740;
  const SAIL_MAX_FALL = 155;
  const MOVE_ACCEL_GROUND = 2100;
  const MOVE_ACCEL_AIR = 1350;
  const MAX_SPEED = 295;
  const JUMP_VEL = -545;
  const COYOTE_TIME = 0.11;
  const JUMP_BUFFER = 0.12;

  function create(spawnX, spawnY) {
    return {
      x: spawnX,
      y: spawnY - HEIGHT,
      w: WIDTH,
      h: HEIGHT,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      sailing: false,
      sailOpen: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      squashX: 1,
      squashY: 1,
      runPhase: 0,
      invulnTimer: 0,
      scarf: [
        { x: spawnX, y: spawnY - 26 },
        { x: spawnX - 8, y: spawnY - 25 },
        { x: spawnX - 16, y: spawnY - 24 },
        { x: spawnX - 24, y: spawnY - 23 }
      ],
      spawnX,
      spawnY,
      lastWindLabel: "Calm",
      lastWindStrength: 0
    };
  }

  function respawn(player) {
    player.x = player.spawnX;
    player.y = player.spawnY - player.h;
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
    player.sailing = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.invulnTimer = 0.45;
    for (let i = 0; i < player.scarf.length; i++) {
      player.scarf[i].x = player.x + player.w * 0.5 - player.facing * i * 7;
      player.scarf[i].y = player.y + 14;
    }
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function update(player, input, platforms, windZones, dt, callbacks) {
    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    if (input.move !== 0) {
      player.facing = input.move > 0 ? 1 : -1;
    }

    // Sail/glide state: hold Jump/Space or Sail while falling in air
    const wantsSail =
      !player.onGround &&
      (input.sailHeld || (input.jumpHeld && player.vy > -10));
    player.sailing = wantsSail;
    const targetOpen = wantsSail ? 1 : 0;
    player.sailOpen += (targetOpen - player.sailOpen) * Math.min(1, dt * 12);

    // Sample local wind
    const wind = Aeolian.Wind.sampleForce(
      windZones,
      player.x,
      player.y,
      player.w,
      player.h,
      player.sailing
    );
    player.lastWindLabel = wind.label;
    player.lastWindStrength = wind.strength;

    // Horizontal movement
    const accel = player.onGround ? MOVE_ACCEL_GROUND : MOVE_ACCEL_AIR;
    if (input.move !== 0) {
      player.vx += input.move * accel * dt;
    } else {
      const friction = player.onGround ? 1850 : (player.sailing ? 320 : 620);
      if (Math.abs(player.vx) <= friction * dt) {
        player.vx = 0;
      } else {
        player.vx -= Math.sign(player.vx) * friction * dt;
      }
    }

    // Apply wind horizontal drift (stronger wind + open sail = more drift)
    const driftMultiplier = player.sailing ? 1.35 + wind.strength * 0.55 : 1.0;
    player.vx += wind.fx * driftMultiplier * dt;

    // Subtle ambient sail drift so gliding always feels alive in the dusk breeze
    if (player.sailing && wind.strength < 0.05) {
      player.vx += 42 * dt;
    }

    // Clamp horizontal speed (allow higher speed when catching a strong tailwind)
    const maxSpd = MAX_SPEED + Math.abs(wind.fx) * (player.sailing ? 0.36 : 0.25);
    if (Math.abs(player.vx) > maxSpd) {
      player.vx = Math.sign(player.vx) * maxSpd;
    }

    // Coyote time & jump buffering
    if (player.onGround) {
      player.coyoteTimer = COYOTE_TIME;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      player.jumpBufferTimer = JUMP_BUFFER;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    }

    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_VEL;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.squashX = 0.8;
      player.squashY = 1.24;
      if (callbacks && callbacks.onJump) callbacks.onJump(player);
    }

    // Variable jump height when releasing jump early
    if (!input.jumpHeld && player.vy < -220 && wind.fy >= 0) {
      player.vy *= 0.86;
    }

    // Gravity + wind vertical force (stronger wind + open sail gives extra lift)
    const sailLift = player.sailing ? -(260 + wind.strength * 520) : 0;
    player.vy += (GRAVITY + wind.fy + sailLift) * dt;
    const fallCap = player.sailing && wind.fy >= 0
      ? Math.max(45, SAIL_MAX_FALL - wind.strength * 95)
      : MAX_FALL;
    if (player.vy > fallCap) player.vy = fallCap;
    if (player.vy < -680) player.vy = -680;

    // Move horizontally and collide
    player.x += player.vx * dt;
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (overlap(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)) {
        if (player.vx > 0) {
          player.x = p.x - player.w;
        } else if (player.vx < 0) {
          player.x = p.x + p.w;
        }
        player.vx = 0;
      }
    }

    // Move vertically and collide
    const wasOnGround = player.onGround;
    const prevVy = player.vy;
    player.onGround = false;
    let standingPlatform = null;

    player.y += player.vy * dt;
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (overlap(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)) {
        if (player.vy >= 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          standingPlatform = p;
        } else if (player.vy < 0) {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }

    // Ride moving kinetic platforms
    if (standingPlatform && (standingPlatform.dx || standingPlatform.dy)) {
      player.x += standingPlatform.dx || 0;
      player.y += standingPlatform.dy || 0;
    }

    if (!wasOnGround && player.onGround) {
      const impact = Math.min(1, Math.abs(prevVy) / 600);
      player.squashX = 1 + impact * 0.28;
      player.squashY = 1 - impact * 0.24;
      if (callbacks && callbacks.onLand) callbacks.onLand(player, impact);
    }

    // Smooth squash/stretch recovery
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

    // Run cycle
    if (player.onGround && Math.abs(player.vx) > 20) {
      player.runPhase += dt * Math.abs(player.vx) * 0.055;
    } else {
      player.runPhase = 0;
    }

    // Update trailing scarf influenced by movement and wind
    const anchorX = player.x + player.w * 0.5 - player.facing * 5;
    const anchorY = player.y + 15;
    player.scarf[0].x = anchorX;
    player.scarf[0].y = anchorY;
    for (let i = 1; i < player.scarf.length; i++) {
      const prev = player.scarf[i - 1];
      const curr = player.scarf[i];
      const windPushX = (-player.facing * 18 + wind.fx * 0.03) * dt;
      const windPushY = (Math.sin(performance.now() * 0.01 + i) * 16 + wind.fy * 0.015) * dt;
      curr.x += windPushX;
      curr.y += windPushY;
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const segLen = 7.5;
      if (dist > segLen) {
        curr.x = prev.x + (dx / dist) * segLen;
        curr.y = prev.y + (dy / dist) * segLen;
      }
    }
  }

  function draw(ctx, player, time) {
    const cx = player.x + player.w * 0.5;
    const bottomY = player.y + player.h;

    if (player.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.45;
    } else {
      ctx.save();
    }

    // Trailing teal scarf
    ctx.strokeStyle = "#4ca397";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < player.scarf.length; i++) {
      const pt = player.scarf[i];
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    ctx.translate(cx, bottomY);
    ctx.scale(player.squashX, player.squashY);

    // Glide sail wing when sailing in air (scales open smoothly and billows with wind)
    if (player.sailOpen > 0.04) {
      const open = player.sailOpen;
      const tilt = Math.max(-0.26, Math.min(0.26, player.vx * 0.00055));
      const billow = Math.sin(time * 9) * (1.8 + player.lastWindStrength * 3.2);
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(tilt);
      ctx.scale(0.35 + open * 0.65, 0.25 + open * 0.75);
      ctx.fillStyle = "rgba(245, 236, 220, 0.92)";
      ctx.strokeStyle = "#8a6024";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, -2);
      ctx.quadraticCurveTo(0, -28 - billow, 34, -2);
      ctx.quadraticCurveTo(0, -7 - billow * 0.4, -34, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Teal wind accent stripe along the sail canopy
      ctx.strokeStyle = "rgba(76, 201, 188, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-24, -6);
      ctx.quadraticCurveTo(0, -18 - billow * 0.7, 24, -6);
      ctx.stroke();

      // Struts
      ctx.strokeStyle = "#8a6024";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, -9);
      ctx.lineTo(0, 10);
      ctx.lineTo(14, -9);
      ctx.stroke();
      ctx.restore();
    }

    // Spinning brass wind-up key on the automaton's back
    ctx.save();
    ctx.translate(-player.facing * 11, -24);
    const keySpin = Math.sin(time * (4.5 + Math.min(8, Math.abs(player.vx) * 0.03)));
    ctx.strokeStyle = "#f2cf84";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-player.facing * 8, 0);
    ctx.stroke();

    ctx.translate(-player.facing * 9, 0);
    ctx.scale(1, 0.35 + Math.abs(keySpin) * 0.65);
    ctx.fillStyle = "#e6c37b";
    ctx.strokeStyle = "#6e4c1d";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -5, 4.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 5, 4.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Articulated iron automaton feet
    const stride = player.onGround ? Math.sin(player.runPhase) * 6 : 4;
    ctx.fillStyle = "#2b3036";
    ctx.fillRect(-8 + stride * 0.5, -11, 7, 11);
    ctx.fillRect(1 - stride * 0.5, -11, 7, 11);
    ctx.fillStyle = "#b98942";
    ctx.fillRect(-9 + stride * 0.5, -3, 9, 3);
    ctx.fillRect(0 - stride * 0.5, -3, 9, 3);

    // Copper & brass automaton torso
    const bodyGrad = ctx.createLinearGradient(-11, -30, 11, -10);
    bodyGrad.addColorStop(0, "#d98c57");
    bodyGrad.addColorStop(1, "#8c4a27");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-11, -29, 22, 19, 5);
    ctx.fill();
    ctx.strokeStyle = "#2e1c12";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Brass chest plate & glowing teal wind gauge core
    ctx.fillStyle = "#e6c37b";
    ctx.fillRect(-7, -25, 14, 11);
    ctx.fillStyle = "#283036";
    ctx.fillRect(-5, -23, 10, 7);
    ctx.fillStyle = player.sailing ? "#76f7e5" : "#4cc9b8";
    ctx.fillRect(-3, -21, 6, 3);

    // Riveted brass automaton head dome
    ctx.fillStyle = "#d4a353";
    ctx.beginPath();
    ctx.roundRect(-10, -44, 20, 16, 7);
    ctx.fill();
    ctx.strokeStyle = "#3b2810";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Top tiny antenna spire
    ctx.strokeStyle = "#f2cf84";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(0, -50);
    ctx.stroke();
    ctx.fillStyle = "#5ec4b6";
    ctx.beginPath();
    ctx.arc(0, -51, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing teal optical lens / visor
    const eyeX = player.facing * 3.5;
    ctx.fillStyle = "#222930";
    ctx.beginPath();
    ctx.arc(eyeX, -36, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6ef0df";
    ctx.beginPath();
    ctx.arc(eyeX, -36, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8fffc";
    ctx.beginPath();
    ctx.arc(eyeX + 1, -37.2, 1.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  return { create, respawn, update, draw };
})();
