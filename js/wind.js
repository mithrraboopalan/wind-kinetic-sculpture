window.Aeolian = window.Aeolian || {};

Aeolian.Wind = (function () {
  let streaks = [];

  function initStreaks(levelWidth, levelHeight, count) {
    streaks = [];
    for (let i = 0; i < count; i++) {
      streaks.push({
        x: Math.random() * levelWidth,
        y: Math.random() * levelHeight,
        len: 28 + Math.random() * 44,
        speed: 45 + Math.random() * 55,
        alpha: 0.1 + Math.random() * 0.18
      });
    }
  }

  function sampleForce(windZones, px, py, pw, ph, sailing) {
    const cx = px + pw * 0.5;
    const cy = py + ph * 0.5;
    let fx = 0;
    let fy = 0;
    let activeLabel = "Calm";
    let strength = 0;

    for (let i = 0; i < windZones.length; i++) {
      const z = windZones[i];
      if (cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h) {
        const sailBoost = sailing ? 1.55 : 1.0;
        fx += z.fx * sailBoost;
        fy += z.fy * sailBoost;
        const mag = Math.hypot(z.fx, z.fy) / 900;
        if (mag > strength) {
          strength = mag;
          if (Math.abs(z.fy) > Math.abs(z.fx)) {
            activeLabel = z.fy < 0 ? "Updraft" : "Downdraft";
          } else {
            activeLabel = z.fx > 0 ? "Tailwind →" : "Headwind ←";
          }
        }
      }
    }

    return { fx, fy, label: activeLabel, strength: Math.min(1, strength) };
  }

  function update(dt, levelWidth, levelHeight) {
    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      s.x += s.speed * dt;
      s.y += Math.sin(s.x * 0.01) * 6 * dt;
      if (s.x > levelWidth + 60) {
        s.x = -60;
        s.y = Math.random() * levelHeight;
      }
    }
  }

  function drawZones(ctx, windZones, time) {
    for (let i = 0; i < windZones.length; i++) {
      const z = windZones[i];
      const isVertical = Math.abs(z.fy) > Math.abs(z.fx);

      ctx.save();
      ctx.beginPath();
      ctx.rect(z.x, z.y, z.w, z.h);
      ctx.clip();

      // Soft translucent wind tunnel tint
      const grad = isVertical
        ? ctx.createLinearGradient(z.x, z.y + z.h, z.x, z.y)
        : ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y);

      if (isVertical) {
        grad.addColorStop(0, "rgba(62, 207, 192, 0.28)");
        grad.addColorStop(1, "rgba(44, 158, 148, 0.04)");
      } else {
        grad.addColorStop(0, "rgba(76, 201, 188, 0.20)");
        grad.addColorStop(0.5, "rgba(76, 201, 188, 0.07)");
        grad.addColorStop(1, "rgba(76, 201, 188, 0.20)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(z.x, z.y, z.w, z.h);

      // Animated wind ribbons inside the zone (teal wind accents)
      const lineCount = isVertical ? Math.max(4, Math.floor(z.w / 28)) : Math.max(3, Math.floor(z.h / 26));
      ctx.strokeStyle = isVertical
        ? "rgba(110, 240, 224, 0.56)"
        : "rgba(96, 224, 210, 0.48)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";

      for (let j = 0; j < lineCount; j++) {
        if (isVertical) {
          const dir = z.fy < 0 ? -1 : 1;
          const lx = z.x + ((j + 0.5) / lineCount) * z.w;
          const speed = 220 + (j % 3) * 40;
          const travel = z.h + 80;
          const offset = ((time * speed + j * 97) % travel);
          const ly = dir < 0 ? z.y + z.h + 40 - offset : z.y - 40 + offset;
          const wave = Math.sin(time * 4 + j) * 6;

          ctx.beginPath();
          ctx.moveTo(lx + wave, ly);
          ctx.quadraticCurveTo(lx - wave, ly - dir * 24, lx + wave * 0.5, ly - dir * 48);
          ctx.stroke();
        } else {
          const dir = z.fx > 0 ? 1 : -1;
          const ly = z.y + ((j + 0.5) / lineCount) * z.h;
          const speed = 260 + (j % 3) * 45;
          const travel = z.w + 90;
          const offset = ((time * speed + j * 113) % travel);
          const lx = dir > 0 ? z.x - 45 + offset : z.x + z.w + 45 - offset;
          const wave = Math.sin(time * 5 + j) * 4;

          ctx.beginPath();
          ctx.moveTo(lx, ly + wave);
          ctx.quadraticCurveTo(lx + dir * 28, ly - wave, lx + dir * 56, ly + wave * 0.5);
          ctx.stroke();
        }
      }

      // Subtle grate base for updraft vents
      if (isVertical && z.fy < 0) {
        ctx.fillStyle = "rgba(56, 66, 72, 0.85)";
        ctx.fillRect(z.x, z.y + z.h - 10, z.w, 10);
        ctx.fillStyle = "#d4a353";
        for (let gx = z.x + 6; gx < z.x + z.w - 6; gx += 16) {
          ctx.fillRect(gx, z.y + z.h - 8, 8, 4);
        }
      }

      ctx.restore();
    }
  }

  function drawAmbientStreaks(ctx) {
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      ctx.strokeStyle = `rgba(116, 226, 212, ${(s.alpha * 1.15).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.len, s.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { initStreaks, sampleForce, update, drawZones, drawAmbientStreaks };
})();
