(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hud = document.getElementById("hud");
  const hudWind = document.getElementById("hud-wind");
  const hudOrbs = document.getElementById("hud-orbs");
  const hudSector = document.getElementById("hud-sector");
  const hudHearts = document.getElementById("hud-hearts");
  const controlBar = document.getElementById("control-bar");
  const touchControls = document.getElementById("touch-controls");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayComplete = document.getElementById("overlay-complete");
  const overlayGameOver = document.getElementById("overlay-gameover");

  const gameoverScore = document.getElementById("gameover-score");
  const gameoverBest = document.getElementById("gameover-best");
  const btnRetryLevel = document.getElementById("btn-retry-level");
  const btnMainMenu = document.getElementById("btn-main-menu");

  const completeEyebrow = document.getElementById("complete-eyebrow");
  const completeTitle = document.getElementById("complete-title");
  const completeMessage = document.getElementById("complete-message");
  const completeChimes = document.getElementById("complete-chimes");
  const completeTime = document.getElementById("complete-time");

  const btnStart = document.getElementById("btn-start");
  const btnTitleRestart = document.getElementById("btn-title-restart");
  const btnMenu = document.getElementById("btn-menu");
  const btnSound = document.getElementById("btn-sound");
  const btnRestart = document.getElementById("btn-restart");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseMenu = document.getElementById("btn-pause-menu");
  const btnNext = document.getElementById("btn-next");
  const btnReplay = document.getElementById("btn-replay");

  // Responsive viewport state
  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;

  // Game state
  let state = "title"; // "title" | "playing" | "paused" | "complete"
  let currentLevelIndex = 0;
  let level = Aeolian.Levels.load(0);
  let player = Aeolian.Player.create(level.spawn.x, level.spawn.y);
  let cam = { x: 0, y: 0 };
  let particles = [];
  let stageTime = 0;
  let worldTime = 0;
  let windKnots = 14;
  let windFactor = 1.0;
  let windState = "normal"; // "normal" | "warning" | "lull"
  let hearts = 3;
  const MAX_HEARTS = 3;
  let shakeTimer = 0;
  let shakeIntensity = 0;
  let flashAlpha = 0;
  let flashCount = 0;
  let shutterDiscs = [];
  let gustCooldown = 0;
  let gustBoostTimer = 0;
  let gustRipples = [];
  let beaconAwakened = false;
  let lastTimestamp = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(240, rect.height);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function formatTime(sec) {
    const whole = Math.max(0, Math.floor(sec));
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function spawnParticles(x, y, count, color, speed, spreadY) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * speed * 2,
        vy: -Math.random() * speed * (spreadY || 1),
        size: 2.5 + Math.random() * 4,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
  }

  function drawParticles() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loadStage(index) {
    currentLevelIndex = index % Aeolian.Levels.count();
    level = Aeolian.Levels.load(currentLevelIndex);
    player = Aeolian.Player.create(level.spawn.x, level.spawn.y);
    Aeolian.Wind.initStreaks(level.width, level.height, 42);
    particles = [];
    shutterDiscs = [];
    gustRipples = [];
    gustCooldown = 0;
    gustBoostTimer = 0;
    flashAlpha = 0;
    flashCount = 0;
    stageTime = 0;
    hearts = MAX_HEARTS;
    beaconAwakened = false;
    cam.x = Math.max(0, player.x - viewW * 0.35);
    cam.y = Math.max(0, player.y - viewH * 0.55);
    updateHud();
  }

  function updateHud() {
    const collected = level.chimes.filter((c) => c.collected).length;
    const windBonus = Math.round((player.lastWindStrength || 0) * 10);
    const sailBonus = player.sailing ? 2 : 0;
    const shownKnots = Math.max(2, Math.round(windKnots + windBonus + sailBonus));

    if (windState === "warning") {
      hudWind.textContent = `${shownKnots}kt ⚠ LULL`;
      hudWind.style.color = "#f2cf84";
    } else if (windState === "lull") {
      hudWind.textContent = `${shownKnots}kt (STALL)`;
      hudWind.style.color = "#e88b61";
    } else {
      hudWind.textContent = `${shownKnots}kt`;
      hudWind.style.color = "";
    }
    hudOrbs.textContent = `${collected}/${level.chimes.length}`;
    hudSector.textContent = level.name;
    const full = "♥".repeat(Math.max(0, hearts));
    const empty = "♡".repeat(Math.max(0, MAX_HEARTS - hearts));
    hudHearts.textContent = (full + empty).split("").join(" ");
  }

  function setOverlays() {
    overlayTitle.classList.toggle("hidden", state !== "title");
    overlayPause.classList.toggle("hidden", state !== "paused");
    overlayComplete.classList.toggle("hidden", state !== "complete");
    overlayGameOver.classList.toggle("hidden", state !== "gameover");
    hud.classList.toggle("hidden", state === "title");
    if (controlBar) controlBar.classList.toggle("hidden", state !== "playing");
    touchControls.classList.toggle("hidden", state !== "playing");
  }

  function startGame() {
    Aeolian.Audio.unlock();
    loadStage(0);
    state = "playing";
    setOverlays();
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      setOverlays();
    } else if (state === "paused") {
      state = "playing";
      setOverlays();
    }
  }

  function restartStage() {
    Aeolian.Audio.unlock();
    loadStage(currentLevelIndex);
    state = "playing";
    setOverlays();
  }

  function toggleMute() {
    const muted = Aeolian.Audio.toggleMute();
    btnSound.textContent = muted ? "Sound : off" : "Sound : on";
  }

  function getScore() {
    const collected = level.chimes.filter((c) => c.collected).length;
    const delivered = level.passengers
      ? level.passengers.filter((p) => p.state === "delivered").length
      : 0;
    return currentLevelIndex * 500 + collected * 100 + delivered * 250;
  }

  function loseHeart() {
    hearts = Math.max(0, hearts - 1);
    shakeTimer = 0.28;
    shakeIntensity = 9;
    Aeolian.Audio.playHazard();
    if (hearts <= 0) {
      const score = getScore();
      let best = 0;
      try {
        best = Number(localStorage.getItem("aeolian_foundry_best") || 0);
        if (score > best) {
          best = score;
          localStorage.setItem("aeolian_foundry_best", String(best));
        }
      } catch (e) {
        best = score;
      }
      gameoverScore.textContent = String(score);
      gameoverBest.textContent = String(best);
      state = "gameover";
      setOverlays();
      updateHud();
    } else {
      Aeolian.Player.respawn(player);
      updateHud();
    }
  }

  function completeStage() {
    if (beaconAwakened) return;
    beaconAwakened = true;
    Aeolian.Audio.playBeacon();
    spawnParticles(level.beacon.x, level.beacon.y - 92, 28, "#f2cf84", 220, 1.3);
    spawnParticles(level.beacon.x, level.beacon.y - 92, 18, "#76e4d5", 190, 1.4);

    const collected = level.chimes.filter((c) => c.collected).length;
    const isLast = currentLevelIndex === Aeolian.Levels.count() - 1;

    completeEyebrow.textContent = isLast ? "Sanctuary Beacon Lit" : "SCULPTURE AWAKENED";
    completeTitle.textContent = isLast ? "Summit Reached" : level.name;
    if (isLast) {
      completeMessage.textContent =
        "You harmonized the grand wind spire and awakened the sanctuary rotor.";
      completeMessage.classList.remove("hidden");
    } else {
      completeMessage.textContent = "";
      completeMessage.classList.add("hidden");
    }
    completeChimes.textContent = `${collected} / ${level.chimes.length}`;
    completeTime.textContent = formatTime(stageTime);
    btnNext.textContent = isLast ? "Traverse Again" : "Next Stage";

    state = "complete";
    setOverlays();
  }

  function checkWorldInteractions() {
    // Chimes
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;
    for (let i = 0; i < level.chimes.length; i++) {
      const c = level.chimes[i];
      if (c.collected) continue;
      if (Math.hypot(px - c.x, py - c.y) < 28) {
        c.collected = true;
        Aeolian.Audio.playChime();
        spawnParticles(c.x, c.y, 12, "#f2cf84", 120, 1.2);
      }
    }

    // Checkpoints
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      if (cp.active) continue;
      if (Math.abs(px - cp.x) < 28 && Math.abs(player.y + player.h - cp.y) < 60) {
        cp.active = true;
        player.spawnX = cp.x - player.w * 0.5;
        player.spawnY = cp.y;
        Aeolian.Audio.playCheckpoint();
        spawnParticles(cp.x, cp.y - 52, 14, "#5ec4b6", 130, 1.2);
      }
    }

    // Rideable spinning gears (freeze with flash to board the green gap; fast spin knocks back)
    if (level.rideGears) {
      for (let i = 0; i < level.rideGears.length; i++) {
        const res = Aeolian.Gears.resolvePlayerGear(level.rideGears[i], player);
        if (res === "knockback") {
          spawnParticles(px, py, 12, "#e88b61", 160, 1.1);
          loseHeart();
          return;
        }
      }
    }

    // Hazards (steam grates)
    if (player.invulnTimer <= 0) {
      for (let i = 0; i < level.hazards.length; i++) {
        const h = level.hazards[i];
        if (
          player.x < h.x + h.w &&
          player.x + player.w > h.x &&
          player.y < h.y + h.h &&
          player.y + player.h > h.y
        ) {
          spawnParticles(px, py, 14, "#e88b61", 150, 1.1);
          loseHeart();
          return;
        }
      }
    }

    // Fell into canyon
    if (player.y > level.height + 140) {
      loseHeart();
      return;
    }

    // Small passengers (pick up when nearby, deliver at marked station)
    if (level.passengers) {
      for (let i = 0; i < level.passengers.length; i++) {
        const p = level.passengers[i];
        if (p.state === "waiting" && Math.hypot(px - p.x, py - (p.y - 12)) < 36) {
          p.state = "riding";
          Aeolian.Audio.playCheckpoint();
          spawnParticles(p.x, p.y - 12, 10, "#f2cf84", 110, 1.0);
        } else if (
          p.state === "riding" &&
          level.station &&
          Math.hypot(px - level.station.x, py - (level.station.y - 20)) < 54
        ) {
          p.state = "delivered";
          p.x = level.station.x;
          p.y = level.station.y;
          Aeolian.Audio.playCheckpoint();
          spawnParticles(level.station.x, level.station.y - 22, 14, "#5ef09b", 130, 1.1);
        }
      }
    }

    // Beacon goal (only completes when ALL orbs collected AND ALL passengers delivered)
    const allOrbs = level.chimes.every((c) => c.collected);
    const allDelivered = !level.passengers || level.passengers.every((p) => p.state === "delivered");
    if (
      allOrbs &&
      allDelivered &&
      Math.hypot(px - level.beacon.x, py - (level.beacon.y - 52)) < 52
    ) {
      completeStage();
    }
  }

  function updateCamera(dt) {
    // Follow both sideways and upward with subtle directional look-ahead
    const lookAheadX = player.facing * 68 + player.vx * 0.14;
    const lookAheadY = player.vy < -60 ? -55 : Math.min(24, player.vy * 0.05);
    const targetX = player.x + player.w * 0.5 + lookAheadX - viewW * 0.45;
    const targetY = player.y + player.h * 0.5 + lookAheadY - viewH * 0.56;
    const maxCamX = Math.max(0, level.width - viewW);
    const maxCamY = Math.max(0, level.height - viewH);

    const clampedX = Math.max(0, Math.min(maxCamX, targetX));
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));

    cam.x += (clampedX - cam.x) * Math.min(1, dt * 6.5);
    cam.y += (clampedY - cam.y) * Math.min(1, dt * 6.0);
  }

  function drawSkyAndParallax() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    skyGrad.addColorStop(0, level.skyTop);
    skyGrad.addColorStop(0.58, level.skyMid);
    skyGrad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Dusk horizon glow
    const sunX = viewW * 0.74 - cam.x * 0.03;
    const sunY = viewH * 0.62 - cam.y * 0.02;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 260);
    sunGlow.addColorStop(0, "rgba(224, 146, 86, 0.42)");
    sunGlow.addColorStop(0.42, "rgba(185, 110, 67, 0.18)");
    sunGlow.addColorStop(1, "rgba(15, 23, 36, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dusk stars
    ctx.fillStyle = "rgba(245, 236, 220, 0.35)";
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 197 + 43) % viewW);
      const sy = ((i * 89 + 17) % Math.max(120, Math.floor(viewH * 0.48)));
      const tw = 1 + Math.sin(worldTime * 1.4 + i) * 0.45;
      ctx.beginPath();
      ctx.arc(sx, sy, tw, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered slowly turning grand kinetic wind-sculpture in the background
    const scX = viewW * 0.52 - cam.x * 0.06;
    const scY = viewH * 0.44 - cam.y * 0.04;
    const scR = Math.min(viewW, viewH) * 0.34;
    ctx.save();
    ctx.translate(scX, scY);

    // Outer slow brass ring
    ctx.save();
    ctx.rotate(worldTime * 0.08);
    ctx.strokeStyle = "rgba(212, 163, 83, 0.16)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, scR, 0, Math.PI * 2);
    ctx.stroke();

    // Radial sculpture vanes
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(185, 110, 67, 0.18)" : "rgba(76, 163, 151, 0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(scR * 0.28, 0);
      ctx.lineTo(scR * 0.98, 0);
      ctx.stroke();

      ctx.fillStyle = i % 3 === 0 ? "rgba(76, 163, 151, 0.16)" : "rgba(212, 163, 83, 0.14)";
      ctx.beginPath();
      ctx.moveTo(scR * 0.62, 0);
      ctx.quadraticCurveTo(scR * 0.82, -18, scR * 0.96, 0);
      ctx.quadraticCurveTo(scR * 0.82, 10, scR * 0.62, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Counter-rotating inner copper ring
    ctx.save();
    ctx.rotate(-worldTime * 0.13);
    ctx.strokeStyle = "rgba(185, 110, 67, 0.22)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, scR * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Core teal wind eye
    const coreGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, scR * 0.26);
    coreGlow.addColorStop(0, "rgba(86, 214, 198, 0.24)");
    coreGlow.addColorStop(1, "rgba(86, 214, 198, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, scR * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant foundry ridges (parallax)
    ctx.fillStyle = "rgba(16, 22, 30, 0.42)";
    ctx.beginPath();
    ctx.moveTo(0, viewH);
    for (let x = -40; x <= viewW + 80; x += 80) {
      const worldX = x + cam.x * 0.14;
      const ridgeY = viewH * 0.68 + Math.sin(worldX * 0.004) * 48 + Math.cos(worldX * 0.009) * 26;
      ctx.lineTo(x, ridgeY);
    }
    ctx.lineTo(viewW, viewH);
    ctx.closePath();
    ctx.fill();

    // Distant rotating wind-tower silhouettes
    for (let i = 0; i < 4; i++) {
      const tx = ((i * 380 - cam.x * 0.2) % (viewW + 460)) - 120;
      const drawX = tx < -140 ? tx + viewW + 460 : tx;
      const ty = viewH * 0.72 + (i % 2) * 32;
      ctx.fillStyle = "rgba(18, 24, 30, 0.55)";
      ctx.fillRect(drawX - 8, ty - 110, 16, 220);

      ctx.save();
      ctx.translate(drawX, ty - 104);
      ctx.rotate(worldTime * (0.28 + i * 0.07) * (i % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = "rgba(212, 163, 83, 0.28)";
      ctx.lineWidth = 4;
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -48);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPlatform(p) {
    ctx.save();
    if (p.style === "stone") {
      ctx.fillStyle = "#2b323b";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      // Burnished brass & copper ledge trim
      ctx.fillStyle = "#c9964c";
      ctx.fillRect(p.x, p.y, p.w, 10);
      ctx.fillStyle = "#7a4a2a";
      ctx.fillRect(p.x, p.y + 10, p.w, 5);
      // Subtle green safe-edge indicator strips
      ctx.fillStyle = "rgba(88, 214, 132, 0.72)";
      ctx.fillRect(p.x + 2, p.y, 18, 3);
      ctx.fillRect(p.x + p.w - 20, p.y, 18, 3);
      ctx.strokeStyle = "rgba(12, 16, 20, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    } else if (p.style === "brass") {
      const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      grad.addColorStop(0, "#e3bc71");
      grad.addColorStop(0.5, "#b96e43");
      grad.addColorStop(1, "#5c351e");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      // Green safe landing edge glow
      ctx.fillStyle = "rgba(88, 214, 132, 0.78)";
      ctx.fillRect(p.x + 2, p.y, p.w - 4, 3);
      ctx.strokeStyle = "#2a1a10";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      // Rivets
      ctx.fillStyle = "#f7dfab";
      for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 26) {
        ctx.beginPath();
        ctx.arc(rx, p.y + 10, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Moving kinetic platform (green safe cue + teal wind accent)
      ctx.fillStyle = "#234a43";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#52d189";
      ctx.fillRect(p.x, p.y, p.w, 6);
      ctx.fillStyle = "#4cc9b8";
      ctx.fillRect(p.x, p.y + 6, p.w, 3);
      ctx.strokeStyle = "#d4a353";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save();
    ctx.fillStyle = "#3d2219";
    ctx.fillRect(h.x, h.y + 6, h.w, h.h - 6);
    const spikes = Math.max(3, Math.floor(h.w / 14));
    const sw = h.w / spikes;
    ctx.fillStyle = "#e07146";
    for (let i = 0; i < spikes; i++) {
      const sx = h.x + i * sw;
      ctx.beginPath();
      ctx.moveTo(sx, h.y + h.h);
      ctx.lineTo(sx + sw * 0.5, h.y);
      ctx.lineTo(sx + sw, h.y + h.h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    drawSkyAndParallax();

    ctx.save();
    let shakeX = 0;
    let shakeY = 0;
    if (shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * 2 * shakeIntensity * (shakeTimer / 0.28);
      shakeY = (Math.random() - 0.5) * 2 * shakeIntensity * (shakeTimer / 0.28);
    }
    ctx.translate(-Math.round(cam.x) + shakeX, -Math.round(cam.y) + shakeY);

    // Ambient wind streaks across the world
    Aeolian.Wind.drawAmbientStreaks(ctx);

    // Background rotating kinetic gears
    for (let i = 0; i < level.bgGears.length; i++) {
      const g = level.bgGears[i];
      Aeolian.Gears.drawGear(ctx, g, worldTime * g.speed);
    }

    // Wind zones
    Aeolian.Wind.drawZones(ctx, level.windZones, worldTime);

    // Stroboscope mechanisms (visible range ring + shutter disc flash)
    if (level.stroboscopes) {
      for (let i = 0; i < level.stroboscopes.length; i++) {
        const s = level.stroboscopes[i];
        const ready = s.cooldown <= 0;
        ctx.save();
        ctx.translate(s.x, s.y);

        // Visible activation range ring
        ctx.strokeStyle = ready
          ? "rgba(94, 214, 196, 0.34)"
          : "rgba(212, 163, 83, 0.22)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, s.range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Stroboscope housing
        ctx.fillStyle = "#343e46";
        ctx.fillRect(-6, -12, 12, 24);
        ctx.fillStyle = "#d4a353";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#241c14";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Lens eye (glows bright cyan-white when ready, dim amber on cooldown)
        ctx.fillStyle = ready ? "#b8fff5" : "#6b5a44";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Flying shutter discs
    for (let i = 0; i < shutterDiscs.length; i++) {
      const d = shutterDiscs[i];
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(worldTime * 18);
      ctx.fillStyle = "#f5ecdc";
      ctx.strokeStyle = "#4cc9b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Rideable interactive gears + momentum crank linkages
    if (level.rideGears) {
      for (let i = 0; i < level.rideGears.length; i++) {
        const g = level.rideGears[i];
        // Draw momentum crank linkage driving the gear
        const crankX = g.x - g.radius - 42;
        const crankY = g.y + 38;
        const crankR = 20;
        const pinX = crankX + Math.cos(g.angle || 0) * crankR;
        const pinY = crankY + Math.sin(g.angle || 0) * crankR;
        const rodX = g.x + Math.cos((g.angle || 0) + Math.PI) * (g.radius * 0.45);
        const rodY = g.y + Math.sin((g.angle || 0) + Math.PI) * (g.radius * 0.45);

        ctx.save();
        // Crank flywheel
        ctx.fillStyle = "#3c464f";
        ctx.strokeStyle = "#b98942";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(crankX, crankY, crankR + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Connecting linkage rod
        ctx.strokeStyle = "#d4a353";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pinX, pinY);
        ctx.lineTo(rodX, rodY);
        ctx.stroke();
        ctx.strokeStyle = "#4d3616";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Brass pivot pins
        ctx.fillStyle = "#f2cf84";
        ctx.beginPath();
        ctx.arc(pinX, pinY, 4.5, 0, Math.PI * 2);
        ctx.arc(rodX, rodY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        Aeolian.Gears.drawRideableGear(ctx, g, worldTime);
      }
    }

    // Platforms
    for (let i = 0; i < level.platforms.length; i++) {
      drawPlatform(level.platforms[i]);
    }

    // Conveyor belts with moving arrows & 3-flash reversal counter
    if (level.conveyors) {
      for (let i = 0; i < level.conveyors.length; i++) {
        const c = level.conveyors[i];
        ctx.save();
        ctx.fillStyle = "#262e36";
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = "#d4a353";
        ctx.lineWidth = 2;
        ctx.strokeRect(c.x, c.y, c.w, c.h);

        // Animated directional chevron arrows
        ctx.beginPath();
        ctx.rect(c.x + 2, c.y + 1, c.w - 4, c.h - 2);
        ctx.clip();
        ctx.strokeStyle = c.dir > 0 ? "#5ec4b6" : "#f2cf84";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const spacing = 24;
        const shift = ((worldTime * c.speed * 0.65 * windFactor * c.dir) % spacing + spacing) % spacing;
        for (let ax = c.x - spacing + shift; ax < c.x + c.w + spacing; ax += spacing) {
          const midY = c.y + c.h * 0.5;
          ctx.beginPath();
          ctx.moveTo(ax - c.dir * 5, midY - 4);
          ctx.lineTo(ax + c.dir * 3, midY);
          ctx.lineTo(ax - c.dir * 5, midY + 4);
          ctx.stroke();
        }
        ctx.restore();

        // Compact counter showing progress toward the 3rd-flash reversal
        ctx.save();
        ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(20, 26, 32, 0.8)";
        ctx.fillRect(c.x + c.w * 0.5 - 32, c.y - 20, 64, 15);
        ctx.strokeStyle = "rgba(94, 214, 196, 0.55)";
        ctx.lineWidth = 1;
        ctx.strokeRect(c.x + c.w * 0.5 - 32, c.y - 20, 64, 15);
        ctx.fillStyle = "#e8fffc";
        ctx.fillText(`REV ${flashCount}/3`, c.x + c.w * 0.5, c.y - 9);
        ctx.restore();
      }
    }

    // Hazards
    for (let i = 0; i < level.hazards.length; i++) {
      drawHazard(level.hazards[i]);
    }

    // Checkpoints
    for (let i = 0; i < level.checkpoints.length; i++) {
      Aeolian.Gears.drawCheckpoint(ctx, level.checkpoints[i], worldTime);
    }

    // Marked passenger drop-off station
    if (level.station) {
      const sx = level.station.x;
      const sy = level.station.y;
      ctx.save();
      ctx.fillStyle = "rgba(88, 214, 132, 0.16)";
      ctx.fillRect(sx - 28, sy - 44, 56, 44);
      ctx.strokeStyle = "#5ef09b";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 28, sy - 44, 56, 44);
      ctx.fillStyle = "#5ef09b";
      ctx.font = "700 9px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DROP", sx, sy - 49);
      ctx.restore();
    }

    // Small passengers (waiting, riding with player, or delivered at station)
    if (level.passengers) {
      for (let i = 0; i < level.passengers.length; i++) {
        const p = level.passengers[i];
        let drawX = p.x;
        let drawY = p.y;
        if (p.state === "riding") {
          drawX = player.x + player.w * 0.5 - player.facing * (14 + i * 12);
          drawY = player.y - 8 + Math.sin(worldTime * 6 + i) * 3;
        } else if (p.state === "delivered") {
          drawX = level.station ? level.station.x + (i % 2 === 0 ? -8 : 8) : p.x;
          drawY = level.station ? level.station.y : p.y;
        }
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.fillStyle = p.state === "delivered" ? "#5ef09b" : "#f2cf84";
        ctx.beginPath();
        ctx.roundRect(-6, -16, 12, 12, 4);
        ctx.fill();
        ctx.fillStyle = "#f5ecdc";
        ctx.beginPath();
        ctx.arc(0, -21, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Goal beacon sculpture
    Aeolian.Gears.drawBeacon(ctx, level.beacon, worldTime, beaconAwakened);

    // Chimes
    for (let i = 0; i < level.chimes.length; i++) {
      Aeolian.Gears.drawChime(ctx, level.chimes[i], worldTime);
    }

    // Player
    Aeolian.Player.draw(ctx, player, worldTime);

    // Expanding Gust Pulse ripple rings
    for (let i = 0; i < gustRipples.length; i++) {
      const r = gustRipples[i];
      const alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      ctx.save();
      ctx.strokeStyle = `rgba(94, 232, 214, ${(alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 4 * alpha + 1.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    drawParticles();

    ctx.restore();

    // Brief white flash overlay when a stroboscope triggers
    if (flashAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, flashAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;
    worldTime += dt;

    const input = Aeolian.Input.getState();

    if (input.mutePressed) {
      toggleMute();
    }
    if (input.pausePressed && (state === "playing" || state === "paused")) {
      togglePause();
    }
    if (input.resetPressed && state === "playing") {
      Aeolian.Player.respawn(player);
      updateHud();
    } else if (input.restartPressed && (state === "paused" || state === "complete")) {
      restartStage();
    }

    if (state === "playing") {
      stageTime += dt;

      // Update Gust Pulse cooldown & active boost
      if (gustCooldown > 0) gustCooldown = Math.max(0, gustCooldown - dt);
      if (gustBoostTimer > 0) gustBoostTimer = Math.max(0, gustBoostTimer - dt);

      // Trigger Gust Pulse on E or Shift
      if (input.gustPressed && gustCooldown <= 0) {
        gustCooldown = 5.0;
        gustBoostTimer = 3.5;
        gustRipples.push({
          x: player.x + player.w * 0.5,
          y: player.y + player.h * 0.5,
          radius: 16,
          maxRadius: 230
        });
        Aeolian.Audio.playGust();
        spawnParticles(player.x + player.w * 0.5, player.y + player.h * 0.5, 16, "#5ef0db", 180, 1.0);
      }

      // Update expanding Gust Pulse ripples
      for (let i = gustRipples.length - 1; i >= 0; i--) {
        gustRipples[i].radius += 420 * dt;
        if (gustRipples[i].radius >= gustRipples[i].maxRadius) {
          gustRipples.splice(i, 1);
        }
      }

      // Dynamic wind cycle around 14 kt with periodic warned gust lulls
      const cycle = stageTime % 18;
      if (cycle < 10) {
        windState = "normal";
        windKnots = 14 + Math.sin(stageTime * 0.9) * 2.5 + Math.cos(stageTime * 0.4) * 1.2;
        windFactor = 1.0;
      } else if (cycle < 13) {
        windState = "warning";
        const t = (cycle - 10) / 3;
        windKnots = 14 - t * 6 + Math.sin(stageTime * 2.0) * 0.8;
        windFactor = 1.0 - t * 0.45;
      } else if (cycle < 17) {
        windState = "lull";
        windKnots = 3.5 + Math.sin(stageTime * 1.1) * 1.0;
        windFactor = 0.14;
      } else {
        windState = "normal";
        const t = cycle - 17;
        windKnots = 4 + t * 10;
        windFactor = 0.14 + t * 0.86;
      }

      // Active Gust Pulse boosts wind speed & spins up machinery even during lulls
      if (gustBoostTimer > 0) {
        windKnots += 8;
        windFactor = Math.max(windFactor, 1.45);
      }

      Aeolian.Gears.updateMovingPlatforms(level.platforms, worldTime);
      Aeolian.Gears.updateRideableGears(level.rideGears, dt * windFactor);
      Aeolian.Wind.update(dt * Math.max(0.2, windFactor), level.width, level.height);

      // Update stroboscope cooldowns
      if (level.stroboscopes) {
        for (let i = 0; i < level.stroboscopes.length; i++) {
          const s = level.stroboscopes[i];
          if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
        }
      }

      // Decay white flash overlay & screen shake
      if (flashAlpha > 0) {
        flashAlpha = Math.max(0, flashAlpha - dt * 2.8);
      }
      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - dt);
      }

      // Fire shutter disc to nearest ready stroboscope on Space or canvas tap
      if (input.flashPressed && level.stroboscopes) {
        const refX = input.flashTap ? input.flashTap.x + cam.x : player.x + player.w * 0.5;
        const refY = input.flashTap ? input.flashTap.y + cam.y : player.y + player.h * 0.5;
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < level.stroboscopes.length; i++) {
          const s = level.stroboscopes[i];
          if (s.cooldown > 0) continue;
          const d = Math.hypot(refX - s.x, refY - s.y);
          if (d <= s.range && d < bestDist) {
            bestDist = d;
            best = s;
          }
        }
        if (best) {
          shutterDiscs.push({
            x: player.x + player.w * 0.5,
            y: player.y + player.h * 0.5,
            target: best,
            speed: 780
          });
          best.cooldown = best.cooldownDuration || 2.2;
        }
      }

      // Update flying shutter discs
      for (let i = shutterDiscs.length - 1; i >= 0; i--) {
        const d = shutterDiscs[i];
        const dx = d.target.x - d.x;
        const dy = d.target.y - d.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= d.speed * dt + 8) {
          // Impact: white flash + freeze linked gear for 3 seconds
          flashAlpha = 0.72;
          flashCount++;
          const gear = level.rideGears && level.rideGears[d.target.gearIndex];
          if (gear) {
            gear.freezeTimer = 3.0;
            gear.frozen = true;
            spawnParticles(gear.x, gear.y, 18, "#5ef09b", 170, 1.0);
          }
          // Every 3rd flash reverses the conveyors
          if (flashCount >= 3) {
            flashCount = 0;
            Aeolian.Audio.playConveyorReverse();
            if (level.conveyors) {
              for (let j = 0; j < level.conveyors.length; j++) {
                const c = level.conveyors[j];
                c.dir *= -1;
                spawnParticles(c.x + c.w * 0.5, c.y, 12, "#f2cf84", 120, 0.8);
              }
            }
          }
          spawnParticles(d.target.x, d.target.y, 14, "#ffffff", 150, 1.0);
          Aeolian.Audio.playFlash();
          shutterDiscs.splice(i, 1);
        } else {
          d.x += (dx / dist) * d.speed * dt;
          d.y += (dy / dist) * d.speed * dt;
        }
      }
      Aeolian.Player.update(player, input, level.platforms, level.windZones, dt, {
        onJump: (p) => {
          Aeolian.Audio.playJump();
          spawnParticles(p.x + p.w * 0.5, p.y + p.h, 6, "#f5ecdc", 75, 0.5);
        },
        onLand: (p, impact) => {
          Aeolian.Audio.playLand(impact);
          spawnParticles(p.x + p.w * 0.5, p.y + p.h, 5, "#d4b88c", 65, 0.35);
        }
      });
      checkWorldInteractions();
      // Conveyor belt push when standing on top of one
      if (player.onGround && level.conveyors) {
        const feetY = player.y + player.h;
        for (let i = 0; i < level.conveyors.length; i++) {
          const c = level.conveyors[i];
          if (
            player.x + player.w > c.x &&
            player.x < c.x + c.w &&
            Math.abs(feetY - c.y) <= 8
          ) {
            player.x += c.dir * c.speed * windFactor * dt;
          }
        }
      }
      updateParticles(dt);
      updateCamera(dt);
      Aeolian.Audio.updateWind(player.lastWindStrength * (player.sailing ? 1 : 0.55));
      updateHud();
    } else if (state === "title") {
      Aeolian.Gears.updateMovingPlatforms(level.platforms, worldTime);
      Aeolian.Wind.update(dt, level.width, level.height);
      cam.x = Math.sin(worldTime * 0.12) * 120 + 140;
      cam.y = Math.max(0, level.height - viewH - 40);
      Aeolian.Audio.updateWind(0.12);
    } else {
      updateParticles(dt);
      Aeolian.Audio.updateWind(0.05);
    }

    render();
    Aeolian.Input.endFrame();
    requestAnimationFrame(loop);
  }

  // Event listeners
  window.addEventListener("resize", resize);
  btnStart.addEventListener("click", startGame);
  btnTitleRestart.addEventListener("click", restartStage);
  btnMenu.addEventListener("click", () => {
    state = "title";
    setOverlays();
  });
  btnSound.addEventListener("click", toggleMute);
  btnRestart.addEventListener("click", restartStage);
  btnResume.addEventListener("click", togglePause);
  btnPauseRestart.addEventListener("click", restartStage);
  btnPauseMenu.addEventListener("click", () => {
    state = "title";
    setOverlays();
  });
  btnNext.addEventListener("click", () => {
    Aeolian.Audio.unlock();
    const nextIdx = (currentLevelIndex + 1) % Aeolian.Levels.count();
    loadStage(nextIdx);
    state = "playing";
    setOverlays();
  });
  btnReplay.addEventListener("click", restartStage);
  btnRetryLevel.addEventListener("click", restartStage);
  btnMainMenu.addEventListener("click", () => {
    state = "title";
    setOverlays();
  });

  // Boot
  Aeolian.Input.init();
  resize();
  loadStage(0);
  setOverlays();
  requestAnimationFrame(loop);
})();
