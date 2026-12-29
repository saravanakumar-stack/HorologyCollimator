// Horology Collimator - Core Game Engine & Antique Pocketwatch Renderer
(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hud = document.getElementById("hud");
  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudTimer = document.getElementById("hud-timer");
  const hudTargets = document.getElementById("hud-targets");
  const hudActivates = document.getElementById("hud-activates");
  const ratchetPill = document.querySelector(".ratchet-pill");
  const ratchetDots = document.querySelectorAll("#ratchet-dots .dot");
  const integrityFill = document.getElementById("integrity-fill");
  const hintBanner = document.getElementById("hint-banner");
  const hintText = document.getElementById("hint-text");
  const touchBar = document.getElementById("touch-bar");

  const overlayMenu = document.getElementById("overlay-menu");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayVictory = document.getElementById("overlay-victory");
  const overlayGameOver = document.getElementById("overlay-gameover");
  const levelButtonsEl = document.getElementById("level-buttons");
  const menuBest = document.getElementById("menu-best");

  const WATCH_RADIUS = 260;
  const BEST_KEY = "horology_collimator_best_v1";

  // Game State
  let mode = "menu"; // menu | playing | paused | victory | gameover
  let levelIndex = 0;
  let score = 0;
  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  let timeLeft = 120;
  let integrity = 100;
  let activations = 0;
  let totalActivations = 0;
  let selectedCollimatorIdx = 0;
  let lockHoldTimer = 0;
  let hazardCooldown = 0;
  let shakeTime = 0;
  let elapsed = 0;
  let lastFrame = performance.now();
  let viewScale = 1;
  let centerX = 0;
  let centerY = 0;

  let currentLevel = null;
  let beamSegments = [];
  let sparks = [];
  let targetLocks = {};
  let prevLockedCount = 0;

  // Decorative interlocking background gears
  const bgGears = [
    { x: -135, y: -120, r: 62, teeth: 18, speed: 0.28, color: "#9c6d2c" },
    { x: -45, y: -165, r: 38, teeth: 12, speed: -0.42, color: "#b58134" },
    { x: 140, y: -105, r: 58, teeth: 16, speed: -0.26, color: "#8e5f27" },
    { x: 155, y: 125, r: 66, teeth: 20, speed: 0.22, color: "#a8742f" },
    { x: -145, y: 135, r: 54, teeth: 16, speed: -0.32, color: "#7f5422" },
    { x: 0, y: 0, r: 88, teeth: 24, speed: 0.14, color: "#6d481e" }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function spawnSparks(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 115;
      sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        r: 1.5 + Math.random() * 2.2
      });
    }
  }

  function loadLevel(idx, keepScore = false) {
    levelIndex = Math.max(0, Math.min(window.HOROLOGY_LEVELS.length - 1, idx));
    currentLevel = deepClone(window.HOROLOGY_LEVELS[levelIndex]);
    if (!keepScore) score = 0;
    timeLeft = currentLevel.timeLimit;
    integrity = 100;
    activations = 0;
    totalActivations = 0;
    selectedCollimatorIdx = 0;
    lockHoldTimer = 0;
    hazardCooldown = 0;
    prevLockedCount = 0;
    sparks = [];
    targetLocks = {};
    currentLevel.targets.forEach((t) => { targetLocks[t.id] = false; });

    hintText.textContent = currentLevel.hint;
    updateHud();
    setMode("playing");
    window.horologyAudio.startAmbience();
  }

  function setMode(next) {
    mode = next;
    overlayMenu.classList.toggle("hidden", next !== "menu");
    overlayPause.classList.toggle("hidden", next !== "paused");
    overlayVictory.classList.toggle("hidden", next !== "victory");
    overlayGameOver.classList.toggle("hidden", next !== "gameover");
    const inGame = next === "playing" || next === "paused";
    hud.classList.toggle("hidden", !inGame);
    hintBanner.classList.toggle("hidden", next !== "playing");
    touchBar.classList.toggle("hidden", next !== "playing");
  }

  function updateHud() {
    if (!currentLevel) return;
    hudLevel.textContent = `${currentLevel.roman} / IV`;
    hudScore.textContent = String(Math.floor(score)).padStart(4, "0");
    hudTimer.textContent = formatTime(timeLeft);
    const mod = activations % 3;
    hudActivates.textContent = `${mod}/3`;
    ratchetDots.forEach((dot, i) => {
      dot.classList.toggle("active", i < mod);
    });
    const lockedCount = Object.values(targetLocks).filter(Boolean).length;
    hudTargets.textContent = `${lockedCount} / ${currentLevel.targets.length}`;
    integrityFill.style.width = `${Math.max(0, Math.min(100, integrity))}%`;
    menuBest.textContent = String(Math.floor(bestScore)).padStart(4, "0");
  }

  function activateCollimator(colIdx) {
    if (mode !== "playing" || !currentLevel) return;
    const col = currentLevel.collimators[colIdx];
    if (!col) return;
    selectedCollimatorIdx = colIdx;
    col.state = (col.state + 1) % col.states.length;
    activations += 1;
    totalActivations += 1;
    window.horologyAudio.playActivate();
    spawnSparks(col.x, col.y, "#f3d27a", 10);

    // Every 3rd collimator activation automatically reverses adjacent conveyors!
    if (activations % 3 === 0) {
      if (currentLevel.conveyors.length > 0) {
        currentLevel.conveyors.forEach((cv) => {
          cv.dir *= -1;
          spawnSparks((cv.x1 + cv.x2) * 0.5, (cv.y1 + cv.y2) * 0.5, "#78f2ff", 14);
        });
      }
      ratchetPill.classList.remove("pulse");
      void ratchetPill.offsetWidth;
      ratchetPill.classList.add("pulse");
      window.horologyAudio.playReverse();
    }
    updateHud();
  }

  function angleDiffDeg(a, b) {
    let d = ((a - b + 540) % 360) - 180;
    return Math.abs(d);
  }

  // Distance from point (px, py) to segment (x1, y1)-(x2, y2)
  function pointToSegDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function traceBeams(dt) {
    beamSegments = [];
    const newLocks = {};
    currentLevel.targets.forEach((t) => { newLocks[t.id] = false; });
    let hazardHit = false;

    for (const emitter of currentLevel.emitters) {
      let ox = emitter.x;
      let oy = emitter.y;
      let angleDeg = emitter.angle;
      let slit = "wide";
      const color = emitter.color;
      const visited = new Set();

      for (let bounce = 0; bounce < 6; bounce++) {
        const rad = (angleDeg * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = Math.sin(rad);
        const maxLen = 520;

        let bestT = maxLen;
        let hitType = "wall";
        let hitObj = null;

        // Check collimators
        for (const col of currentLevel.collimators) {
          if (visited.has(col.id)) continue;
          const vx = col.x - ox;
          const vy = col.y - oy;
          const proj = vx * dx + vy * dy;
          if (proj > 12 && proj < bestT) {
            const perp = Math.abs(vx * dy - vy * dx);
            if (perp < 26) {
              bestT = proj;
              hitType = "collimator";
              hitObj = col;
            }
          }
        }

        // Check targets
        for (const tgt of currentLevel.targets) {
          const vx = tgt.x - ox;
          const vy = tgt.y - oy;
          const proj = vx * dx + vy * dy;
          if (proj > 10 && proj < bestT) {
            const perp = Math.abs(vx * dy - vy * dx);
            if (perp < 24) {
              bestT = proj;
              hitType = "target";
              hitObj = tgt;
            }
          }
        }

        const ex = ox + dx * bestT;
        const ey = oy + dy * bestT;
        beamSegments.push({ x1: ox, y1: oy, x2: ex, y2: ey, slit, color });

        // Check hazard collisions along this segment
        for (const hz of currentLevel.hazards) {
          const d = pointToSegDist(hz.x, hz.y, ox, oy, ex, ey);
          if (d < hz.radius + 4) {
            hazardHit = true;
            if (Math.random() < 0.35) {
              spawnSparks(hz.x, hz.y, "#ff6b7c", 2);
            }
          }
        }

        if (hitType === "collimator" && hitObj) {
          visited.add(hitObj.id);
          const st = hitObj.states[hitObj.state];
          ox = hitObj.x;
          oy = hitObj.y;
          angleDeg = st.angle;
          slit = st.slit;
        } else if (hitType === "target" && hitObj) {
          const aligned = angleDiffDeg(angleDeg, hitObj.acceptAngle) <= 12;
          if (slit === "collimated" && aligned) {
            newLocks[hitObj.id] = true;
          }
          break;
        } else {
          break;
        }
      }
    }

    targetLocks = newLocks;
    const lockedCount = Object.values(targetLocks).filter(Boolean).length;
    if (lockedCount > prevLockedCount) {
      window.horologyAudio.playLock();
    }
    prevLockedCount = lockedCount;

    if (hazardHit && hazardCooldown <= 0) {
      integrity -= 14 * dt;
      if (integrity < 0) integrity = 0;
      shakeTime = 0.14;
      if (Math.floor(elapsed * 5) % 4 === 0) {
        window.horologyAudio.playHazard();
      }
      if (integrity <= 0) {
        triggerGameOver("Mainspring coil overload drained watch integrity.");
      }
    }
  }

  function triggerVictory() {
    const timeBonus = Math.round(timeLeft * 12);
    const effBonus = Math.max(0, 250 - totalActivations * 15);
    score += 500 + timeBonus + effBonus;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(Math.floor(bestScore)));
    }
    window.horologyAudio.playVictory();
    document.getElementById("stat-time").textContent = formatTime(timeLeft);
    document.getElementById("stat-acts").textContent = String(totalActivations);
    document.getElementById("stat-score").textContent = String(Math.floor(score)).padStart(4, "0");
    document.getElementById("victory-fact").innerHTML = currentLevel.fact;
    const isLast = levelIndex >= window.HOROLOGY_LEVELS.length - 1;
    document.getElementById("victory-title").textContent = isLast ? "MASTER HOROLOGIST" : "CALIBRE COMPLETE";
    document.getElementById("btn-next-level").textContent = isLast ? "PLAY AGAIN" : "NEXT CALIBRE";
    setMode("victory");
    updateHud();
  }

  function triggerGameOver(reason) {
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(Math.floor(bestScore)));
    }
    window.horologyAudio.playGameOver();
    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("go-level").textContent = currentLevel.roman;
    document.getElementById("go-score").textContent = String(Math.floor(score)).padStart(4, "0");
    setMode("gameover");
    updateHud();
  }

  function update(dt) {
    elapsed += dt;
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (hazardCooldown > 0) hazardCooldown = Math.max(0, hazardCooldown - dt);

    // Update sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    if (mode !== "playing" || !currentLevel) return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      triggerGameOver("Time expired before all parallel beams locked.");
      return;
    }

    // Move slipping mainspring hazards
    for (const hz of currentLevel.hazards) {
      hz.x = hz.baseX + Math.sin(elapsed * hz.speed + hz.phase) * hz.ampX;
      hz.y = hz.baseY + Math.cos(elapsed * hz.speed + hz.phase) * hz.ampY;
    }

    traceBeams(dt);

    // Check if all target apertures are locked
    const allLocked = currentLevel.targets.length > 0 &&
      currentLevel.targets.every((t) => targetLocks[t.id]);
    if (allLocked) {
      lockHoldTimer += dt;
      if (lockHoldTimer >= 0.65) {
        triggerVictory();
        return;
      }
    } else {
      lockHoldTimer = Math.max(0, lockHoldTimer - dt * 2);
    }

    updateHud();
  }

  // Drawing Helpers
  function drawGear(x, y, r, teeth, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(255, 224, 148, 0.35)";
    ctx.lineWidth = 1.2;

    const inner = r * 0.86;
    const outer = r;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath();
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.stroke();

    // Cutout spokes
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#f3d27a";
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const sa = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * inner * 0.85, Math.sin(sa) * inner * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawScrew(x, y, r = 5) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(-1, -1, 1, 0, 0, r);
    g.addColorStop(0, "#ffe8a3");
    g.addColorStop(1, "#7a531a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1a07";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -r * 0.25);
    ctx.lineTo(r * 0.65, r * 0.25);
    ctx.stroke();
    ctx.restore();
  }

  function drawPocketwatchCase() {
    // Pocketwatch winding crown & bow ring at top
    ctx.save();
    ctx.strokeStyle = "#c9973e";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, -WATCH_RADIUS - 42, 16, Math.PI * 0.2, Math.PI * 0.8, true);
    ctx.stroke();
    ctx.fillStyle = "#8a5c1d";
    ctx.fillRect(-10, -WATCH_RADIUS - 36, 20, 14);
    ctx.strokeStyle = "#f3d27a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, -WATCH_RADIUS - 36, 20, 14);
    ctx.restore();

    // Outer brass bezel
    const outerGrad = ctx.createRadialGradient(-60, -80, 40, 0, 0, WATCH_RADIUS + 34);
    outerGrad.addColorStop(0, "#f5d784");
    outerGrad.addColorStop(0.55, "#b9842c");
    outerGrad.addColorStop(0.85, "#6b4714");
    outerGrad.addColorStop(1, "#3b2509");
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, WATCH_RADIUS + 26, 0, Math.PI * 2);
    ctx.fill();

    // Inner navy dial plate
    const dialGrad = ctx.createRadialGradient(0, -40, 20, 0, 0, WATCH_RADIUS);
    dialGrad.addColorStop(0, "#182c52");
    dialGrad.addColorStop(0.65, "#0d182f");
    dialGrad.addColorStop(1, "#060b16");
    ctx.fillStyle = dialGrad;
    ctx.beginPath();
    ctx.arc(0, 0, WATCH_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Subtle concentric engraving rings
    ctx.strokeStyle = "rgba(243, 210, 122, 0.14)";
    ctx.lineWidth = 1;
    [80, 145, 215, 248].forEach((rr) => {
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Roman numerals
    const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    ctx.fillStyle = "rgba(243, 210, 122, 0.52)";
    ctx.font = "600 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], Math.cos(a) * 234, Math.sin(a) * 234);
    }

    // Animated background gears (scaled by level gearSpeedMult)
    const gMult = (currentLevel && currentLevel.gearSpeedMult) ? currentLevel.gearSpeedMult : 1;
    for (const g of bgGears) {
      drawGear(g.x, g.y, g.r, g.teeth, elapsed * g.speed * gMult, g.color);
    }

    // Anchor screws
    drawScrew(0, -212, 5);
    drawScrew(0, 212, 5);
    drawScrew(-212, 0, 5);
    drawScrew(212, 0, 5);
  }

  function drawConveyor(cv) {
    ctx.save();
    ctx.strokeStyle = "#4d3515";
    ctx.lineWidth = cv.width + 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cv.x1, cv.y1);
    ctx.lineTo(cv.x2, cv.y2);
    ctx.stroke();

    ctx.strokeStyle = "#182742";
    ctx.lineWidth = cv.width;
    ctx.beginPath();
    ctx.moveTo(cv.x1, cv.y1);
    ctx.lineTo(cv.x2, cv.y2);
    ctx.stroke();

    // Moving chevrons showing direction
    const len = Math.hypot(cv.x2 - cv.x1, cv.y2 - cv.y1);
    const angle = Math.atan2(cv.y2 - cv.y1, cv.x2 - cv.x1);
    ctx.translate(cv.x1, cv.y1);
    ctx.rotate(angle);
    const step = 22;
    const offset = ((elapsed * cv.speed * cv.dir) % step + step) % step;
    ctx.strokeStyle = cv.dir > 0 ? "#78f2ff" : "#ffd46a";
    ctx.lineWidth = 2;
    for (let x = offset; x < len - 10; x += step) {
      ctx.beginPath();
      if (cv.dir > 0) {
        ctx.moveTo(x - 5, -5);
        ctx.lineTo(x + 3, 0);
        ctx.lineTo(x - 5, 5);
      } else {
        ctx.moveTo(x + 5, -5);
        ctx.lineTo(x - 3, 0);
        ctx.lineTo(x + 5, 5);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazard(hz) {
    ctx.save();
    ctx.translate(hz.x, hz.y);
    // Glow aura
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, hz.radius + 10);
    aura.addColorStop(0, "rgba(224, 62, 82, 0.35)");
    aura.addColorStop(1, "rgba(224, 62, 82, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, hz.radius + 10, 0, Math.PI * 2);
    ctx.fill();

    // Blued-steel mainspring spiral coil
    ctx.rotate(elapsed * 2.4);
    ctx.strokeStyle = "#6ca8eb";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const turns = 3.2;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      const r = 4 + t * (hz.radius - 4);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Red hazard ruby center
    ctx.fillStyle = "#e03e52";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBeamSegment(seg) {
    ctx.save();
    ctx.lineCap = "round";
    if (seg.slit === "wide") {
      ctx.strokeStyle = seg.color;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 7;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -elapsed * 65;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Narrow, glowing parallel collimated beam
      ctx.strokeStyle = seg.color;
      ctx.shadowColor = seg.color;
      ctx.shadowBlur = 14;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEmitter(em) {
    ctx.save();
    ctx.translate(em.x, em.y);
    ctx.rotate((em.angle * Math.PI) / 180);
    const g = ctx.createRadialGradient(-4, -4, 3, 0, 0, 22);
    g.addColorStop(0, "#ffe8a3");
    g.addColorStop(1, "#7d561b");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f3d27a";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = em.color;
    ctx.shadowColor = em.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(10, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCollimator(col, isSelected) {
    const st = col.states[col.state];
    ctx.save();
    ctx.translate(col.x, col.y);

    if (isSelected) {
      ctx.strokeStyle = "#78f2ff";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate((st.angle * Math.PI) / 180);

    // Brass collar housing
    const g = ctx.createRadialGradient(-5, -5, 4, 0, 0, 25);
    g.addColorStop(0, "#f5d784");
    g.addColorStop(1, "#82571a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Inner dark cavity
    ctx.fillStyle = "#0b1428";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    // Escapement pallet jaws (tight when collimated, open when wide)
    const gap = st.slit === "collimated" ? 4.5 : 11;
    ctx.fillStyle = st.slit === "collimated" ? "#78f2ff" : "#c9973e";
    ctx.fillRect(-14, -gap - 5, 28, 5);
    ctx.fillRect(-14, gap, 28, 5);

    // Node count pips (2-node or 3-node indicator)
    ctx.fillStyle = "#fff1c2";
    for (let i = 0; i < (col.nodes || 2); i++) {
      const a = (i / (col.nodes || 2)) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 20.5, Math.sin(a) * 20.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center ruby jewel
    ctx.fillStyle = st.slit === "collimated" ? "#5ee7a8" : "#e03e52";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTarget(tgt) {
    const locked = targetLocks[tgt.id];
    ctx.save();
    ctx.translate(tgt.x, tgt.y);
    ctx.rotate((tgt.acceptAngle * Math.PI) / 180);

    // Outer brass bezel
    ctx.fillStyle = locked ? "#5ee7a8" : "#c9973e";
    ctx.shadowColor = locked ? "#5ee7a8" : "transparent";
    ctx.shadowBlur = locked ? 18 : 0;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Ruby aperture core
    ctx.fillStyle = locked ? "#163b2d" : "#2e0d16";
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();

    // Inner reticle ring
    ctx.strokeStyle = tgt.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Lock progress arc
    if (locked && lockHoldTimer > 0) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + (lockHoldTimer / 0.65) * Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const minDim = Math.min(rect.width, rect.height);
    viewScale = Math.max(0.45, minDim / 600);
    centerX = rect.width / 2;
    centerY = rect.height / 2;
    return { dpr, rect };
  }

  window.addEventListener("resize", resizeCanvas);

  function render() {
    const { dpr, rect } = resizeCanvas();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const sx = shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;

    ctx.save();
    ctx.translate(centerX + sx, centerY + sy);
    ctx.scale(viewScale, viewScale);

    drawPocketwatchCase();

    if (currentLevel) {
      currentLevel.conveyors.forEach(drawConveyor);
      beamSegments.forEach(drawBeamSegment);
      currentLevel.hazards.forEach(drawHazard);
      currentLevel.emitters.forEach(drawEmitter);
      currentLevel.collimators.forEach((c, i) => drawCollimator(c, i === selectedCollimatorIdx));
      currentLevel.targets.forEach(drawTarget);
    }

    // Draw sparks
    for (const s of sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Input Handling (Mouse / Touch / Keyboard)
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "playing" || !currentLevel) return;
    window.horologyAudio.ensureContext();
    const rect = canvas.getBoundingClientRect();
    const wx = (e.clientX - rect.left - centerX) / viewScale;
    const wy = (e.clientY - rect.top - centerY) / viewScale;

    for (let i = 0; i < currentLevel.collimators.length; i++) {
      const col = currentLevel.collimators[i];
      if (Math.hypot(wx - col.x, wy - col.y) <= 34) {
        activateCollimator(i);
        return;
      }
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.key.toLowerCase() === "p") {
      if (mode === "playing") {
        document.getElementById("pause-fact").innerHTML = currentLevel.fact;
        setMode("paused");
      } else if (mode === "paused") {
        setMode("playing");
      }
      return;
    }
    if (mode !== "playing" || !currentLevel) return;
    if (e.key === "Tab" || e.key === "ArrowRight") {
      e.preventDefault();
      selectedCollimatorIdx = (selectedCollimatorIdx + 1) % currentLevel.collimators.length;
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectedCollimatorIdx = (selectedCollimatorIdx - 1 + currentLevel.collimators.length) % currentLevel.collimators.length;
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      activateCollimator(selectedCollimatorIdx);
    } else if (e.key.toLowerCase() === "r") {
      loadLevel(levelIndex, true);
    }
  });

  // UI Button Wiring
  document.getElementById("btn-play").addEventListener("click", () => loadLevel(0, false));
  document.getElementById("btn-menu-sfx").addEventListener("click", (e) => {
    const on = window.horologyAudio.toggleSfx();
    e.currentTarget.textContent = `SFX: ${on ? "ON" : "OFF"}`;
  });
  document.getElementById("btn-menu-music").addEventListener("click", (e) => {
    const on = window.horologyAudio.toggleMusic();
    e.currentTarget.textContent = `MUSIC: ${on ? "ON" : "OFF"}`;
  });
  document.getElementById("btn-sfx").addEventListener("click", (e) => {
    const on = window.horologyAudio.toggleSfx();
    e.currentTarget.classList.toggle("muted", !on);
  });
  document.getElementById("btn-music").addEventListener("click", (e) => {
    const on = window.horologyAudio.toggleMusic();
    e.currentTarget.classList.toggle("muted", !on);
  });
  document.getElementById("btn-restart").addEventListener("click", () => loadLevel(levelIndex, true));
  document.getElementById("btn-pause").addEventListener("click", () => {
    if (mode === "playing") {
      document.getElementById("pause-fact").innerHTML = currentLevel.fact;
      setMode("paused");
    } else if (mode === "paused") {
      setMode("playing");
    }
  });
  document.getElementById("btn-resume").addEventListener("click", () => setMode("playing"));
  document.getElementById("btn-pause-restart").addEventListener("click", () => loadLevel(levelIndex, true));
  document.getElementById("btn-pause-menu").addEventListener("click", () => setMode("menu"));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    if (levelIndex >= window.HOROLOGY_LEVELS.length - 1) loadLevel(0, false);
    else loadLevel(levelIndex + 1, true);
  });
  document.getElementById("btn-victory-replay").addEventListener("click", () => loadLevel(levelIndex, false));
  document.getElementById("btn-go-retry").addEventListener("click", () => loadLevel(levelIndex, false));
  document.getElementById("btn-go-menu").addEventListener("click", () => setMode("menu"));

  document.getElementById("btn-prev-node").addEventListener("click", () => {
    if (!currentLevel) return;
    selectedCollimatorIdx = (selectedCollimatorIdx - 1 + currentLevel.collimators.length) % currentLevel.collimators.length;
  });
  document.getElementById("btn-next-node").addEventListener("click", () => {
    if (!currentLevel) return;
    selectedCollimatorIdx = (selectedCollimatorIdx + 1) % currentLevel.collimators.length;
  });
  document.getElementById("btn-activate-node").addEventListener("click", () => activateCollimator(selectedCollimatorIdx));

  // Build Level Select Buttons
  window.HOROLOGY_LEVELS.forEach((lvl, idx) => {
    const b = document.createElement("button");
    b.className = "lvl-btn";
    b.textContent = lvl.roman;
    b.title = lvl.name;
    b.addEventListener("click", () => loadLevel(idx, false));
    levelButtonsEl.appendChild(b);
  });

  menuBest.textContent = String(Math.floor(bestScore)).padStart(4, "0");
  requestAnimationFrame(loop);
})();
