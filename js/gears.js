window.Aeolian = window.Aeolian || {};

Aeolian.Gears = (function () {
  function drawGear(ctx, gear, angle) {
    const { x, y, radius, teeth, color, innerColor, alpha = 1 } = gear;
    const outerR = radius + Math.max(6, radius * 0.14);
    const innerR = radius * 0.82;
    const holeR = radius * 0.34;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.45;
      const a3 = a0 + step * 0.67;
      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      } else {
        ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      }
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fillStyle = color || "#b98942";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(30, 24, 18, 0.45)";
    ctx.stroke();

    // Inner recessed ring
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
    ctx.fillStyle = innerColor || "#353c40";
    ctx.fill();

    // Spokes
    ctx.strokeStyle = color || "#b98942";
    ctx.lineWidth = Math.max(3, radius * 0.09);
    const spokeCount = Math.min(6, Math.max(3, Math.floor(teeth / 3)));
    for (let i = 0; i < spokeCount; i++) {
      const a = (i * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * radius * 0.68, Math.sin(a) * radius * 0.68);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, holeR, 0, Math.PI * 2);
    ctx.fillStyle = "#e6c37b";
    ctx.fill();
    ctx.strokeStyle = "#2b241c";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, holeR * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = "#283036";
    ctx.fill();

    ctx.restore();
  }

  function updateMovingPlatforms(platforms, time) {
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.move) continue;
      const prevX = p.x;
      const prevY = p.y;
      const t = time * (p.move.speed || 1) + (p.move.phase || 0);
      p.x = p.baseX + Math.sin(t) * (p.move.ampX || 0);
      p.y = p.baseY + Math.cos(t) * (p.move.ampY || 0);
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }
  }

  function drawChime(ctx, chime, time) {
    if (chime.collected) return;
    const bob = Math.sin(time * 3.4 + chime.x * 0.05) * 6;
    const cx = chime.x;
    const cy = chime.y + bob;

    ctx.save();
    ctx.translate(cx, cy);

    // Glow halo
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, "rgba(242, 207, 132, 0.7)");
    glow.addColorStop(1, "rgba(242, 207, 132, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    // Diamond brass chime with spinning ring
    ctx.rotate(Math.sin(time * 2.2 + chime.y * 0.03) * 0.16);
    ctx.strokeStyle = "#5ec4b6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f2cf84";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#6e4c1d";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function drawCheckpoint(ctx, cp, time) {
    const cx = cp.x;
    const cy = cp.y;
    ctx.save();
    // Pole
    ctx.fillStyle = "#485258";
    ctx.fillRect(cx - 3, cy - 52, 6, 52);
    ctx.fillStyle = "#d4a353";
    ctx.fillRect(cx - 9, cy - 6, 18, 6);

    // Spinning anemometer cups
    ctx.translate(cx, cy - 52);
    const spin = cp.active ? time * 5.2 : time * 0.6;
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * Math.PI * 2) / 3;
      const bx = Math.cos(a) * 14;
      const by = Math.sin(a) * 14;
      ctx.strokeStyle = "#c8a464";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = cp.active ? "#5ec4b6" : "#8b9296";
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = cp.active ? "#f2cf84" : "#6c747a";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBeacon(ctx, beacon, time, awakened) {
    const cx = beacon.x;
    const cy = beacon.y;

    ctx.save();
    // Pedestal tower
    ctx.fillStyle = "#3c454a";
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy);
    ctx.lineTo(cx - 18, cy - 72);
    ctx.lineTo(cx + 18, cy - 72);
    ctx.lineTo(cx + 28, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d4a353";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Base trim
    ctx.fillStyle = "#b98942";
    ctx.fillRect(cx - 32, cy - 10, 64, 10);

    // Kinetic wind sculpture turbine at top
    ctx.translate(cx, cy - 92);

    const glowRadius = awakened ? 88 : 56;
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, glowRadius);
    glow.addColorStop(0, awakened ? "rgba(116, 240, 222, 0.72)" : "rgba(242, 207, 132, 0.48)");
    glow.addColorStop(1, "rgba(242, 207, 132, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    const speed = awakened ? 6.5 : 1.6;
    const blades = 6;
    for (let i = 0; i < blades; i++) {
      ctx.save();
      ctx.rotate(time * speed + (i * Math.PI * 2) / blades);
      ctx.fillStyle = i % 2 === 0 ? "#f2cf84" : "#5ec4b6";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -14, 42, -6);
      ctx.quadraticCurveTo(22, 8, 0, 0);
      ctx.fill();
      ctx.strokeStyle = "rgba(30,24,18,0.4)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Center crystal
    ctx.fillStyle = awakened ? "#cffff7" : "#f5ecdc";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a6024";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  }

  return {
    drawGear,
    updateMovingPlatforms,
    drawChime,
    drawCheckpoint,
    drawBeacon
  };
})();
