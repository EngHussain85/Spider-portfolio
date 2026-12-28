/* ============================================================================
   Hussain Spider (@EngHussain85) — Interactive Portfolio Engine
   ============================================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. 3D Tile Wall Preloader ("HS" — Cubes Disassemble One by One)
     -------------------------------------------------------------------------- */
  var preloader = document.getElementById("preloader");
  var preloaderWall = document.getElementById("preloaderWall");

  if (preloader && !prefersReduced) {
    var cols = 12, rows = 8;
    var frag = document.createDocumentFragment();
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var tile = document.createElement("span");
        tile.className = "preloader__tile";
        // Slower, dramatic radial outward disassembly cube by cube
        var dx = c - (cols - 1) / 2;
        var dy = r - (rows - 1) / 2;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var delay = (dist * 0.11 + ((r * 7 + c * 13) % 5) * 0.055).toFixed(3);
        var rot = ((c + r) % 2 === 0 ? 1 : -1) * (12 + ((c * 3 + r) % 16));
        tile.style.setProperty("--out-d", delay + "s");
        tile.style.setProperty("--rot", rot + "deg");
        tile.style.setProperty("--tx", (dx * 14).toFixed(0) + "px");
        tile.style.setProperty("--ty", (dy * 14 - 24).toFixed(0) + "px");
        frag.appendChild(tile);
      }
    }
    if (preloaderWall) preloaderWall.appendChild(frag);
    window.setTimeout(function () {
      preloader.classList.add("is-breaking");
    }, 1550);
    window.setTimeout(function () {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-locked");
    }, 3350);
  } else if (preloader) {
    preloader.classList.add("is-done");
  }

  /* --------------------------------------------------------------------------
     2A. Living, Interactive Topographic Wave Canvas (Across the ENTIRE Site)
     -------------------------------------------------------------------------- */
  var topoCanvas = document.getElementById("topoCanvas");
  var topoCtx = topoCanvas ? topoCanvas.getContext("2d") : null;
  var globalMouse = { x: -999, y: -999, tx: -999, ty: -999, active: false };
  var glowParticles = [];

  window.addEventListener("pointermove", function (e) {
    globalMouse.tx = e.clientX;
    globalMouse.ty = e.clientY;
    globalMouse.active = true;
    if (glowParticles.length < 24 && Math.random() < 0.45) {
      glowParticles.push({
        x: e.clientX + (Math.random() - 0.5) * 18,
        y: e.clientY + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.35 - Math.random() * 0.55,
        r: 1.2 + Math.random() * 2.2,
        life: 1
      });
    }
  }, { passive: true });

  window.addEventListener("pointerleave", function () {
    globalMouse.active = false;
  });

  if (topoCanvas && topoCtx && !prefersReduced) {
    var topoW = 0, topoH = 0, topoDpr = 1;
    function resizeTopo() {
      topoDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      topoW = window.innerWidth;
      topoH = window.innerHeight;
      topoCanvas.width = Math.floor(topoW * topoDpr);
      topoCanvas.height = Math.floor(topoH * topoDpr);
      topoCtx.setTransform(topoDpr, 0, 0, topoDpr, 0, 0);
    }
    resizeTopo();
    window.addEventListener("resize", resizeTopo, { passive: true });

    var topoStart = performance.now();
    function drawTopo(now) {
      var time = (now - topoStart) * 0.00055;
      var scrollOff = (window.scrollY || 0) * 0.0018;
      var isLight = document.documentElement.getAttribute("data-theme") === "light";

      if (globalMouse.active) {
        globalMouse.x += (globalMouse.tx - globalMouse.x) * 0.38;
        globalMouse.y += (globalMouse.ty - globalMouse.y) * 0.38;
      }

      topoCtx.clearRect(0, 0, topoW, topoH);
      var rows = 14;
      var stepX = 36;

      for (var r = 0; r < rows; r++) {
        var normR = r / (rows - 1);
        var baseY = normR * (topoH + 140) - 70;
        var isGoldLine = r % 4 === 1;

        topoCtx.beginPath();
        for (var x = -stepX; x <= topoW + stepX; x += stepX) {
          var nx = x * 0.0026;
          var wave =
            Math.sin(nx * 1.4 + time + r * 0.55 + scrollOff) * 28 +
            Math.cos(nx * 2.7 - time * 0.8 + r * 0.35 - scrollOff * 0.7) * 16 +
            Math.sin(nx * 0.8 + r * 1.1 + time * 0.4) * 12;

          // Interactive cursor ripple on the living topographic waves
          var y = baseY + wave;
          if (globalMouse.active) {
            var dx = x - globalMouse.x;
            var dy = y - globalMouse.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 240) {
              var force = (1 - dist / 240);
              y += (dy >= 0 ? 1 : -1) * force * force * 34;
            }
          }

          if (x === -stepX) topoCtx.moveTo(x, y);
          else topoCtx.lineTo(x, y);
        }

        if (isLight) {
          topoCtx.strokeStyle = isGoldLine ? "rgba(217, 119, 6, 0.22)" : "rgba(15, 23, 42, 0.11)";
          topoCtx.lineWidth = isGoldLine ? 1.45 : 1.05;
        } else {
          topoCtx.strokeStyle = isGoldLine ? "rgba(251, 191, 36, 0.2)" : "rgba(148, 163, 184, 0.13)";
          topoCtx.lineWidth = isGoldLine ? 1.4 : 1.05;
        }
        topoCtx.stroke();
      }

      // Soft Ambient Golden Glow Aura + Floating Dust Spore around Cursor (No harsh line!)
      if (globalMouse.active && globalMouse.x > -100) {
        var auraGrad = topoCtx.createRadialGradient(
          globalMouse.x, globalMouse.y, 0,
          globalMouse.x, globalMouse.y, 210
        );
        if (isLight) {
          auraGrad.addColorStop(0, "rgba(217, 119, 6, 0.14)");
          auraGrad.addColorStop(0.45, "rgba(217, 119, 6, 0.05)");
          auraGrad.addColorStop(1, "rgba(217, 119, 6, 0)");
        } else {
          auraGrad.addColorStop(0, "rgba(251, 191, 36, 0.16)");
          auraGrad.addColorStop(0.45, "rgba(251, 191, 36, 0.055)");
          auraGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
        }
        topoCtx.fillStyle = auraGrad;
        topoCtx.beginPath();
        topoCtx.arc(globalMouse.x, globalMouse.y, 210, 0, Math.PI * 2);
        topoCtx.fill();
      }

      for (var gp = glowParticles.length - 1; gp >= 0; gp--) {
        var pt = glowParticles[gp];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.022;
        if (pt.life <= 0) {
          glowParticles.splice(gp, 1);
          continue;
        }
        topoCtx.beginPath();
        topoCtx.arc(pt.x, pt.y, pt.r * pt.life, 0, Math.PI * 2);
        topoCtx.fillStyle = isLight
          ? "rgba(217, 119, 6, " + (pt.life * 0.45).toFixed(3) + ")"
          : "rgba(251, 191, 36, " + (pt.life * 0.65).toFixed(3) + ")";
        topoCtx.fill();
      }

      window.requestAnimationFrame(drawTopo);
    }
    window.requestAnimationFrame(drawTopo);
  }

  /* --------------------------------------------------------------------------
     2B. Precision Golden Circle Spider X-Ray Scanner (Exact Pixel-Locked Mask)
     -------------------------------------------------------------------------- */
  var stage = document.getElementById("portraitStage");
  var canvas = document.getElementById("portraitCanvas");
  var baseImg = document.getElementById("portraitBaseImg");
  var xrayImg = document.getElementById("portraitXrayImg");
  var hint = document.getElementById("portraitHint");

  if (stage && canvas && baseImg && xrayImg) {
    var ctx = canvas.getContext("2d");
    var offBase = document.createElement("canvas");
    var offXray = document.createElement("canvas");
    var bCtx = offBase.getContext("2d");
    var xCtx = offXray.getContext("2d");

    // Exact source crop removing transparent top padding above Hussain's hair
    // Matches CSS .portrait-stage aspect-ratio: 960 / 900 and fallback img crop
    var CROP_Y = 300;
    var CROP_W = 960;
    var CROP_H = 900;

    var cw = 0, ch = 0, dpr = 1;
    var pointerIn = false;
    var pMouse = { x: 0.5, y: 0.68 };
    var scanPos = { x: -1, y: -1 };
    var energyLevel = 0;

    // Opening energy-wave intro: brief Spider-Man reveal as tiles open,
    // then a fast golden shockwave bursts from the chest spider emblem and
    // smoothly materializes the black hoodie across the entire body.
    var introState = {
      active: !prefersReduced,
      startTime: 0,
      holdMs: 750,   // clear Spider suit reveal once center preloader tiles open
      fadeMs: 2200,  // majestic, clearly visible expanding golden shockwave
      started: false
    };
    function easeInOutCubic(x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function syncCanvasSize() {
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.round(rect.width);
      ch = Math.round(rect.height);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      offBase.width = canvas.width;
      offBase.height = canvas.height;
      offXray.width = canvas.width;
      offXray.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      xCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Organic morphing fluid shape path — SINGLE shared path for base cutout,
    // X-ray reveal, AND glowing golden plasma border (100% locked boundary!)
    function traceOrganicBlob(targetCtx, cx, cy, r, phase) {
      var pts = 48;
      var radBase = Math.max(1, r);
      targetCtx.beginPath();
      for (var i = 0; i <= pts; i++) {
        var ang = (i / pts) * Math.PI * 2;
        var wobble =
          Math.sin(ang * 3 + phase * 2.15) * (radBase * 0.145) +
          Math.cos(ang * 5 - phase * 1.65) * (radBase * 0.095) +
          Math.sin(ang * 7 + phase * 3.1) * (radBase * 0.05) +
          Math.cos(ang * 2 - phase * 0.95) * (radBase * 0.06);
        var rad = Math.max(2, radBase + wobble);
        var px = cx + Math.cos(ang) * rad;
        var py = cy + Math.sin(ang) * rad;
        if (i === 0) targetCtx.moveTo(px, py);
        else targetCtx.lineTo(px, py);
      }
      targetCtx.closePath();
    }

    function renderPortrait(now) {
      var t = now * 0.0014;
      if (!cw || !ch || !baseImg.complete || !xrayImg.complete || !baseImg.naturalWidth) {
        window.requestAnimationFrame(renderPortrait);
        return;
      }
      if (!stage.classList.contains("is-canvas-ready")) {
        stage.classList.add("is-canvas-ready");
      }

      energyLevel += ((pointerIn ? 1 : 0) - energyLevel) * 0.15;

      // Single unified smoothed scanner position (no unbordered trailing ghost blobs!)
      var targetX = pMouse.x * cw;
      var targetY = pMouse.y * ch;
      if (scanPos.x < 0 || scanPos.y < 0 || (energyLevel < 0.03 && pointerIn)) {
        scanPos.x = targetX;
        scanPos.y = targetY;
      } else {
        scanPos.x += (targetX - scanPos.x) * 0.24;
        scanPos.y += (targetY - scanPos.y) * 0.24;
      }

      // Compute contain-fit bottom-aligned draw rect using cropped aspect ratio
      var cropAspect = CROP_W / CROP_H;
      var boxAspect = cw / ch;
      var dw, dh, dx, dy;
      if (cropAspect > boxAspect) {
        dw = cw; dh = cw / cropAspect; dx = 0; dy = ch - dh;
      } else {
        dh = ch; dw = ch * cropAspect; dx = (cw - dw) / 2; dy = 0;
      }

      ctx.clearRect(0, 0, cw, ch);

      // Opening sequence: brief Spider-Man suit, then expanding golden energy wave
      // bursting outward from the glowing chest Spider emblem to reveal the hoodie!
      if (introState.active) {
        if (!introState.started) {
          introState.started = true;
          // Start after preloader's center tiles actually clear away so you never miss it
          introState.startTime = now + (preloader && !preloader.classList.contains("is-breaking") ? 2050 : 0);
        }
        var elapsed = now - introState.startTime;
        if (elapsed < introState.holdMs) {
          ctx.drawImage(xrayImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);
          window.requestAnimationFrame(renderPortrait);
          return;
        }
        var waveProg = (elapsed - introState.holdMs) / introState.fadeMs;
        if (waveProg < 1) {
          var ep = easeInOutCubic(Math.max(0, Math.min(1, waveProg)));
          // Exact center of glowing golden Spider emblem inside the cropped draw rect
          var ox = dx + dw * 0.50;
          var oy = dy + dh * 0.78;
          // Max radius covering farthest corner (top of head & outer bottom edges)
          var maxWaveR = Math.hypot(dw * 0.62, dh * 0.90);
          var waveR = Math.max(4, maxWaveR * ep);
          // Smoothly fade the glowing plasma beam out in the final 25% of expansion
          var beamAlpha = waveProg < 0.72 ? 1 : Math.max(0, (1 - waveProg) / 0.28);

          // 1) Draw full Spider-Man suit underneath
          ctx.drawImage(xrayImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);

          // 2) Reveal the black hoodie STRICTLY inside the expanding organic energy wave
          bCtx.clearRect(0, 0, cw, ch);
          bCtx.globalCompositeOperation = "source-over";
          traceOrganicBlob(bCtx, ox, oy, waveR, t * 1.8);
          bCtx.fillStyle = "#000";
          bCtx.fill();
          bCtx.globalCompositeOperation = "source-in";
          bCtx.drawImage(baseImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);

          // Soft radiant inner golden rim trailing slightly inside the wave front
          if (beamAlpha > 0.02) {
            bCtx.globalCompositeOperation = "source-atop";
            var innerR = Math.max(1, waveR * 0.72);
            var bandGrad = bCtx.createRadialGradient(ox, oy, innerR, ox, oy, waveR * 1.15);
            bandGrad.addColorStop(0, "rgba(251, 191, 36, 0)");
            bandGrad.addColorStop(0.76, "rgba(251, 191, 36, " + (0.20 * beamAlpha).toFixed(3) + ")");
            bandGrad.addColorStop(1, "rgba(253, 230, 138, " + (0.55 * beamAlpha).toFixed(3) + ")");
            bCtx.fillStyle = bandGrad;
            bCtx.fillRect(0, 0, cw, ch);
          }
          ctx.drawImage(offBase, 0, 0, cw, ch);

          // 3) Crisp glowing golden shockwave beams clipped cleanly to body silhouette
          if (beamAlpha > 0.02) {
            xCtx.clearRect(0, 0, cw, ch);
            xCtx.globalCompositeOperation = "source-over";
            xCtx.lineWidth = 5;
            xCtx.lineJoin = "round";
            xCtx.strokeStyle = "rgba(251, 191, 36, " + (0.95 * beamAlpha).toFixed(3) + ")";
            xCtx.shadowColor = "rgba(251, 191, 36, 0.95)";
            xCtx.shadowBlur = 22;
            traceOrganicBlob(xCtx, ox, oy, waveR, t * 1.8);
            xCtx.stroke();

            if (waveR > 28) {
              xCtx.shadowBlur = 0;
              xCtx.lineWidth = 1.6;
              xCtx.strokeStyle = "rgba(254, 243, 199, " + (0.72 * beamAlpha).toFixed(3) + ")";
              traceOrganicBlob(xCtx, ox, oy, waveR - 14, t * 1.8);
              xCtx.stroke();
            }
            // Clip BOTH rings + glow strictly to opaque silhouette in ONE pass!
            xCtx.shadowBlur = 0;
            xCtx.globalCompositeOperation = "destination-in";
            xCtx.drawImage(baseImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);
            xCtx.globalCompositeOperation = "source-over";
            ctx.drawImage(offXray, 0, 0, cw, ch);
          }

          window.requestAnimationFrame(renderPortrait);
          return;
        }
        introState.active = false;
      }

      if (energyLevel < 0.015) {
        ctx.drawImage(baseImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);
        window.requestAnimationFrame(renderPortrait);
        return;
      }

      // Shared base radius + subtle organic drift so the living blob breathes & shifts
      var scanR = Math.min(120, cw * 0.22) * energyLevel;
      var sx = scanPos.x + Math.sin(t * 1.4) * 3.5 * energyLevel;
      var sy = scanPos.y + Math.cos(t * 1.1) * 3.5 * energyLevel;

      // 1) Base portrait with ONE exact organic morphing cutout
      bCtx.clearRect(0, 0, cw, ch);
      bCtx.globalCompositeOperation = "source-over";
      bCtx.drawImage(baseImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);
      bCtx.globalCompositeOperation = "destination-out";
      traceOrganicBlob(bCtx, sx, sy, scanR, t);
      bCtx.fill();

      // 2) Cyber-Spider X-Ray portrait clipped STRICTLY inside the exact same morphing shape
      xCtx.clearRect(0, 0, cw, ch);
      xCtx.globalCompositeOperation = "source-over";
      traceOrganicBlob(xCtx, sx, sy, scanR, t);
      xCtx.fillStyle = "#000";
      xCtx.fill();
      xCtx.globalCompositeOperation = "source-in";
      xCtx.drawImage(xrayImg, 0, CROP_Y, CROP_W, CROP_H, dx, dy, dw, dh);

      // Subtle inner gold plasma vignette strictly clipped inside the organic blob
      xCtx.globalCompositeOperation = "source-atop";
      var pad = scanR * 1.4;
      var innerRim = xCtx.createRadialGradient(sx, sy, Math.max(1, scanR * 0.65), sx, sy, pad);
      innerRim.addColorStop(0, "rgba(251, 191, 36, 0)");
      innerRim.addColorStop(0.68, "rgba(251, 191, 36, " + (0.14 * energyLevel).toFixed(3) + ")");
      innerRim.addColorStop(1, "rgba(251, 191, 36, " + (0.38 * energyLevel).toFixed(3) + ")");
      xCtx.fillStyle = innerRim;
      xCtx.fillRect(sx - pad, sy - pad, pad * 2, pad * 2);

      // 3) Composite base + clipped X-ray
      ctx.drawImage(offBase, 0, 0, cw, ch);
      ctx.drawImage(offXray, 0, 0, cw, ch);

      // 4) Luminous Golden Plasma Border — traced using the EXACT SAME traceOrganicBlob()!
      ctx.save();
      ctx.lineWidth = 2.6;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(251, 191, 36, " + (0.94 * energyLevel).toFixed(3) + ")";
      ctx.shadowColor = "rgba(251, 191, 36, 0.92)";
      ctx.shadowBlur = 18;
      traceOrganicBlob(ctx, sx, sy, scanR, t);
      ctx.stroke();

      // Delicate inner highlight wave strictly hugging inside the same organic edge
      if (scanR > 26) {
        ctx.shadowBlur = 0;
        ctx.lineWidth = 1.05;
        ctx.strokeStyle = "rgba(253, 230, 138, " + (0.48 * energyLevel).toFixed(3) + ")";
        traceOrganicBlob(ctx, sx, sy, scanR - 4.5, t);
        ctx.stroke();
      }
      ctx.restore();

      window.requestAnimationFrame(renderPortrait);
    }

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize, { passive: true });
    window.requestAnimationFrame(renderPortrait);

    var setPointer = function (e) {
      var rect = stage.getBoundingClientRect();
      pMouse.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pMouse.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      introState.active = false;
      pointerIn = true;
      if (hint) hint.style.opacity = "0";
    };

    stage.addEventListener("pointerenter", setPointer);
    stage.addEventListener("pointermove", setPointer);
    stage.addEventListener("pointerleave", function () {
      pointerIn = false;
    });

    // Touch tap toggle for mobile
    stage.addEventListener("click", function (e) {
      if (e.pointerType !== "touch") return;
      introState.active = false;
      pointerIn = !pointerIn;
      if (pointerIn) {
        pMouse.x = 0.5;
        pMouse.y = 0.7;
        if (hint) hint.style.opacity = "0";
      }
    });

    // Keyboard toggle for accessibility
    stage.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        introState.active = false;
        pointerIn = !pointerIn;
        if (pointerIn) {
          pMouse.x = 0.5;
          pMouse.y = 0.7;
          if (hint) hint.style.opacity = "0";
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Word-by-Word Scroll-Scrubbed About Statement
     -------------------------------------------------------------------------- */
  var scrubEl = document.getElementById("scrubStatement");
  var scrubWords = [];
  var accentKeywords = [
    "Full-Stack", "Developer", "Assiut", "University", "cohort,", "interactive",
    "C++", "Cloudflare", "فول", "ستاك", "أسيوط", "دفعتي", "تفاعلية"
  ];

  function splitScrubWords() {
    if (!scrubEl) return;
    var text = scrubEl.textContent.trim();
    var parts = text.split(/\s+/);
    scrubEl.innerHTML = "";
    scrubWords = parts.map(function (word, idx) {
      var span = document.createElement("span");
      span.className = "scrub-word";
      for (var k = 0; k < accentKeywords.length; k++) {
        if (word.indexOf(accentKeywords[k]) !== -1) {
          span.classList.add("is-accent");
          break;
        }
      }
      span.textContent = word;
      scrubEl.appendChild(span);
      if (idx < parts.length - 1) scrubEl.appendChild(document.createTextNode(" "));
      return span;
    });
    updateScrollEffects();
  }

  /* --------------------------------------------------------------------------
     4. Scroll Progress + Word Scrub + Giant WORK Scale + Sticky Nav Mascot
     -------------------------------------------------------------------------- */
  var progressBar = document.getElementById("scrollProgressBar");
  var workWord = document.getElementById("workWord");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var navIndicator = document.getElementById("navIndicator");
  var sections = ["about", "skills", "work", "education"].map(function (id) {
    return document.getElementById(id);
  });

  function positionNavIndicator(activeLink) {
    if (!navIndicator || !activeLink) return;
    var parent = activeLink.parentElement;
    if (!parent) return;
    var left = activeLink.offsetLeft;
    var width = activeLink.offsetWidth;
    navIndicator.style.width = width + "px";
    navIndicator.style.transform = "translate3d(" + (left - 4) + "px, 0, 0)";
  }

  function setActiveNav(sectionId) {
    var active = null;
    navLinks.forEach(function (link) {
      var match = link.getAttribute("data-section") === sectionId;
      link.classList.toggle("is-active", match);
      if (match) active = link;
    });
    if (active) positionNavIndicator(active);
  }

  var scrollTick = false;
  function updateScrollEffects() {
    var scrollY = window.scrollY || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docH > 0 ? Math.min(1, Math.max(0, scrollY / docH)) : 0;
    if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";

    // Word-by-word scrub
    if (scrubEl && scrubWords.length) {
      var rect = scrubEl.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var progress = (vh * 0.86 - rect.top) / (vh * 0.62 + rect.height * 0.45);
      progress = Math.max(0, Math.min(1, progress));
      var litCount = Math.round(progress * scrubWords.length);
      for (var i = 0; i < scrubWords.length; i++) {
        scrubWords[i].classList.toggle("is-lit", prefersReduced || i < litCount);
      }
    }

    // Giant WORK typographic zoom
    if (workWord && !prefersReduced) {
      var wRect = workWord.parentElement.getBoundingClientRect();
      var wVh = window.innerHeight || 800;
      var wProg = Math.max(0, Math.min(1, (wVh - wRect.top) / (wVh + wRect.height)));
      var scale = 0.78 + wProg * 0.34;
      workWord.style.transform = "scale(" + scale.toFixed(3) + ")";
    }

    // Active section for floating nav mascot
    var currentId = "about";
    for (var s = 0; s < sections.length; s++) {
      var sec = sections[s];
      if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.42) {
        currentId = sec.id;
      }
    }
    setActiveNav(currentId);
    scrollTick = false;
  }

  window.addEventListener("scroll", function () {
    if (!scrollTick) {
      scrollTick = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });
  window.addEventListener("resize", function () {
    updateScrollEffects();
    var current = document.querySelector(".nav-link.is-active");
    if (current) positionNavIndicator(current);
  }, { passive: true });

  /* --------------------------------------------------------------------------
     5. Upright Ordered Vertical Card Deck (Done drops down, Next rises up!)
     -------------------------------------------------------------------------- */
  var skillGroups = Array.prototype.slice.call(document.querySelectorAll(".skill-group"));
  var deckCards = Array.prototype.slice.call(document.querySelectorAll("[data-layer-card]"));
  var deckDots = Array.prototype.slice.call(document.querySelectorAll("[data-layer-btn]"));
  var deckCounter = document.getElementById("deckCounter");

  function activateLayer(idx) {
    skillGroups.forEach(function (g) {
      g.classList.toggle("is-active", Number(g.getAttribute("data-layer")) === idx);
    });
    deckCards.forEach(function (c) {
      var ci = Number(c.getAttribute("data-layer-card"));
      c.classList.toggle("is-active", ci === idx);
      c.classList.toggle("is-done", ci < idx);
    });
    deckDots.forEach(function (d) {
      d.classList.toggle("is-active", Number(d.getAttribute("data-layer-btn")) === idx);
    });
    if (deckCounter) deckCounter.textContent = "0" + (idx + 1) + " / 0" + deckCards.length;
  }

  skillGroups.forEach(function (group) {
    var idx = Number(group.getAttribute("data-layer"));
    group.addEventListener("mouseenter", function () { activateLayer(idx); });
    group.addEventListener("click", function () { activateLayer(idx); });
  });

  deckDots.forEach(function (dot) {
    var idx = Number(dot.getAttribute("data-layer-btn"));
    dot.addEventListener("click", function () {
      activateLayer(idx);
      if (skillGroups[idx]) skillGroups[idx].scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  if ("IntersectionObserver" in window && skillGroups.length) {
    var layerObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activateLayer(Number(entry.target.getAttribute("data-layer")));
        }
      });
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 });
    skillGroups.forEach(function (g) { layerObs.observe(g); });
  }

  /* --------------------------------------------------------------------------
     6. Interactive Project Showcase Tabs (Manual Click + Scroll-Driven Swipe)
     -------------------------------------------------------------------------- */
  function switchShowcaseTab(showcase, idx, fromScroll) {
    var tabs = Array.prototype.slice.call(showcase.querySelectorAll(".showcase-tab"));
    if (!tabs.length) return;
    idx = Math.max(0, Math.min(tabs.length - 1, idx));
    var prevIdx = Number(showcase.getAttribute("data-active-idx") || 0);
    if (prevIdx === idx && showcase.getAttribute("data-initialized") === "1") return;
    var goingBack = idx < prevIdx;
    showcase.setAttribute("data-active-idx", String(idx));
    showcase.setAttribute("data-initialized", "1");

    var panes = Array.prototype.slice.call(showcase.querySelectorAll(".showcase-pane"));
    tabs.forEach(function (b, i) {
      b.classList.toggle("is-active", i === idx);
    });
    panes.forEach(function (p, i) {
      p.classList.remove("is-active", "is-stacked", "is-prev");
      if (i === idx) {
        p.classList.add("is-active");
        p.style.removeProperty("--stack-depth");
      } else if (i < idx) {
        p.classList.add("is-stacked");
        p.style.setProperty("--stack-depth", String(Math.min(3, idx - i)));
      } else {
        p.style.removeProperty("--stack-depth");
      }
    });
    if (!fromScroll) {
      var track = showcase.closest("[data-scroll-tabs]");
      if (track) track.setAttribute("data-manual-lock", "1");
    }
  }

  var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".showcase-tab"));
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var showcase = btn.closest(".project-slab__showcase");
      if (!showcase) return;
      var tabs = Array.prototype.slice.call(showcase.querySelectorAll(".showcase-tab"));
      switchShowcaseTab(showcase, tabs.indexOf(btn), false);
    });
  });

  var scrollTracks = Array.prototype.slice.call(document.querySelectorAll("[data-scroll-tabs]"));
  function updateScrollTabs() {
    if (window.innerWidth <= 1024 || !scrollTracks.length) return;
    scrollTracks.forEach(function (track) {
      var rect = track.getBoundingClientRect();
      var scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable <= 60) return;
      // Release manual lock once user scrolls cleanly past the track
      if (rect.top > window.innerHeight * 0.9 || rect.bottom < window.innerHeight * 0.1) {
        track.removeAttribute("data-manual-lock");
        return;
      }
      if (track.getAttribute("data-manual-lock") === "1") return;
      var progress = Math.max(0, Math.min(0.999, (-rect.top + 92) / scrollable));
      var showcase = track.querySelector(".project-slab__showcase");
      if (!showcase) return;
      var count = showcase.querySelectorAll(".showcase-tab").length || 3;
      var targetIdx = Math.floor(progress * count);
      switchShowcaseTab(showcase, targetIdx, true);
    });
  }
  window.addEventListener("scroll", function () {
    window.requestAnimationFrame(updateScrollTabs);
  }, { passive: true });

  var expData = {
    mechanics: [
      { name: "Simple Pendulum", badge: "T² = (4π²/g)·L", type: "gold" },
      { name: "Mass Spring (Hooke's Law)", badge: "F = k · Δx", type: "gold" },
      { name: "Air Track", badge: "Mechanics Lab", type: "ok" },
      { name: "Viscosity of a Liquid", badge: "Mechanics Lab", type: "ok" }
    ],
    heat: [
      { name: "Specific Heat of a Solid", badge: "Heat Lab", type: "gold" },
      { name: "Linear Expansion", badge: "Heat Lab", type: "gold" },
      { name: "Joule's Constant", badge: "Heat Lab", type: "ok" },
      { name: "Boyle's Law", badge: "P · V = const", type: "ok" }
    ]
  };

  var expFilter = document.getElementById("expFilter");
  var expRows = document.getElementById("expRows");
  if (expFilter && expRows) {
    expFilter.addEventListener("click", function (e) {
      var pill = e.target.closest(".exp-pill");
      if (!pill) return;
      var track = pill.getAttribute("data-track");
      expFilter.querySelectorAll(".exp-pill").forEach(function (p) {
        p.classList.toggle("is-active", p === pill);
      });
      var items = expData[track] || [];
      expRows.innerHTML = items.map(function (item) {
        return '<div class="mini-row"><span>' + item.name +
          '</span><span class="badge-' + item.type + '">' + item.badge + "</span></div>";
      }).join("");
    });
  }

  /* --------------------------------------------------------------------------
     7. Smooth Circular Radial Theme Toggle (Dark / Light) + Mobile Menu
     -------------------------------------------------------------------------- */
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function (e) {
      var cur = document.documentElement.getAttribute("data-theme") || "dark";
      var next = cur === "dark" ? "light" : "dark";
      var applyTheme = function () {
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("hs-theme", next); } catch (err) {}
      };

      if (document.startViewTransition && !prefersReduced) {
        var rect = themeToggle.getBoundingClientRect();
        var x = rect.left + rect.width / 2;
        var y = rect.top + rect.height / 2;
        var maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        var transition = document.startViewTransition(applyTheme);
        transition.ready.then(function () {
          document.documentElement.animate(
            { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + maxR + "px at " + x + "px " + y + "px)"] },
            { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        });
      } else {
        document.documentElement.classList.add("theme-transitioning");
        applyTheme();
        window.setTimeout(function () {
          document.documentElement.classList.remove("theme-transitioning");
        }, 600);
      }
    });
  }

  // Smooth staggered scroll-reveal animations across cards & sections
  var revealEls = document.querySelectorAll(".skill-group, .edu-card, .more-row, .about-meta-item, .contact-builder, .contact-direct");
  if (!prefersReduced && "IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealEls.forEach(function (el, idx) {
      el.classList.add("anim-reveal");
      el.style.transitionDelay = ((idx % 4) * 0.065).toFixed(3) + "s";
      revObs.observe(el);
    });
  }

  var mobileBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", function () {
      var open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. Modals (CV Viewer + Rich Case Studies)
     -------------------------------------------------------------------------- */
  var caseStudies = {
    "golden-exams": {
      title: "Golden Exams — Case Study",
      lead: "Built to replace scattered PDFs and Telegram links for FCI Assiut University students with a single fast, structured study platform.",
      points: [
        "Unified hub for FCI Assiut subjects — 5 active subjects (Electronics, Organizational Behavior, English 1, Math 1, Drawing) with 6 more on the roadmap.",
        "Dual study engine: Real Exam Mode (45-minute countdown timer) and Instant Answer Mode with immediate lecture & page citations.",
        "Smart question filters (All / Wrong / Unanswered / Flagged), randomized exams, local progress tracking, and an anonymous student feedback loop.",
        "Deployed as a zero-build static platform on Cloudflare Pages for instant mobile & desktop loading across Egypt."
      ],
      live: "https://hussain-spider-golden-exams.pages.dev",
      code: "https://github.com/EngHussain85/Golden-Exams"
    },
    "physics-lab": {
      title: "Interactive Physics Lab — Case Study",
      lead: "An interactive practical & theoretical physics lab built for FCI Assiut students covering all 8 Mechanics & Heat experiments.",
      points: [
        "8 complete experiments: Simple Pendulum, Mass Spring (Hooke's Law), Air Track, Viscosity, Specific Heat, Linear Expansion, Joule's Constant, and Boyle's Law.",
        "Dual interactive simulation modes: Free Lab (open apparatus exploration) and Guided Lab (step-by-step stage walkthrough with readings & graph validation).",
        "Realistic virtual instruments including a zoom-lens ruler, stopwatch, speed toggle, plus theoretical exams, random exam paper generator, explanation videos, and PDF guides.",
        "Built-in progress tracker (0/8), exam map & tricks, calculator, unit converter, sound toggle, and Dark/Light themes served from Cloudflare Workers."
      ],
      live: "https://physics-lab-heat-mech.hsen-mohamed85.workers.dev/",
      code: "https://github.com/EngHussain85/physics-lab"
    },
    "spider-portfolio": {
      title: "Spider Portfolio v2 — Engineering Notes",
      lead: "Designed around Strict Bilateral Symmetry, Spider-Tech identity, and zero-framework performance.",
      points: [
        "1:1 pixel-aligned transparent studio portrait + Cyber-Spider exosuit X-ray layer revealed via GPU-accelerated radial CSS mask.",
        "Scroll-scrubbed word-by-word typography, sticky 3D isometric architecture layers, and sticky stacking interactive project slabs.",
        "Full Dark/Light topography themes, English/Arabic (LTR/RTL) bilingual engine, interactive CV modal, and smart Telegram/Gmail project builder."
      ],
      live: "https://hussain-spider-portfolio.pages.dev",
      code: "https://github.com/EngHussain85/Spider-portfolio"
    }
  };

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add("is-locked");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal").forEach(function (m) { m.hidden = true; });
    document.body.classList.remove("is-locked");
  }

  var cvModal = document.getElementById("cvModal");
  var caseModal = document.getElementById("caseModal");
  var caseTitle = document.getElementById("caseModalTitle");
  var caseBody = document.getElementById("caseModalBody");

  document.querySelectorAll("[data-cv-open]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openModal(cvModal);
    });
  });

  document.querySelectorAll("[data-case]").forEach(function (el) {
    el.addEventListener("click", function () {
      var key = el.getAttribute("data-case");
      var data = caseStudies[key];
      if (!data || !caseModal) return;
      caseTitle.textContent = data.title;
      caseBody.innerHTML =
        '<div class="case-grid">' +
          '<p class="case-lead">' + data.lead + "</p>" +
          '<ul class="case-list">' +
            data.points.map(function (pt) { return "<li>" + pt + "</li>"; }).join("") +
          "</ul>" +
          '<div class="case-links">' +
            '<a class="btn btn--primary" href="' + data.live + '" target="_blank" rel="noopener noreferrer">Open live site</a>' +
            '<a class="btn btn--ghost" href="' + data.code + '" target="_blank" rel="noopener noreferrer">See the code</a>' +
          "</div>" +
        "</div>";
      openModal(caseModal);
    });
  });

  document.querySelectorAll("[data-modal-close]").forEach(function (el) {
    el.addEventListener("click", closeAllModals);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAllModals();
  });

  /* --------------------------------------------------------------------------
     9. Original Interactive Project Brief Builder + Copy Email
     -------------------------------------------------------------------------- */
  var clientName = document.getElementById("clientName");
  var projectNotes = document.getElementById("projectNotes");
  var sendTelegramBtn = document.getElementById("sendTelegramBtn");
  var sendEmailBtn = document.getElementById("sendEmailBtn");
  var copyEmailBtn = document.getElementById("copyEmailBtn");

  var selectedService = "a full-stack website";
  var selectedTimeline = "within a month";

  function bindChipGroup(groupId, onChange) {
    var el = document.getElementById(groupId);
    if (!el) return;
    el.addEventListener("click", function (e) {
      var btn = e.target.closest(".brief-chip");
      if (!btn) return;
      el.querySelectorAll(".brief-chip").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      onChange(btn.getAttribute("data-val") || "");
    });
  }
  bindChipGroup("serviceChips", function (v) { selectedService = v; });
  bindChipGroup("timelineChips", function (v) { selectedTimeline = v; });

  function buildMessage() {
    var name = (clientName && clientName.value.trim()) || "there";
    var extra = projectNotes && projectNotes.value.trim() ? "\n\nDetails: " + projectNotes.value.trim() : "";
    return "Hi Hussain, I'm " + name + ". I'm reaching out about " + selectedService + " (" + selectedTimeline + ")." + extra;
  }

  if (sendTelegramBtn) {
    sendTelegramBtn.addEventListener("click", function () {
      var msg = encodeURIComponent(buildMessage());
      window.open("https://t.me/EngHussain85?text=" + msg, "_blank", "noopener,noreferrer");
    });
  }

  if (sendEmailBtn) {
    sendEmailBtn.addEventListener("click", function () {
      var subject = encodeURIComponent("Project Inquiry — " + ((clientName && clientName.value.trim()) || "Portfolio Visitor"));
      var body = encodeURIComponent(buildMessage());
      window.open("https://mail.google.com/mail/?view=cm&fs=1&to=hsen.mohamed85@gmail.com&su=" + subject + "&body=" + body, "_blank", "noopener,noreferrer");
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      var email = "hsen.mohamed85@gmail.com";
      var showCopied = function () {
        var prev = copyEmailBtn.textContent;
        copyEmailBtn.textContent = "Copied!";
        window.setTimeout(function () { copyEmailBtn.textContent = prev; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(showCopied);
      } else {
        showCopied();
      }
    });
  }

  // Initialize
  splitScrubWords();
  setActiveNav("about");
  updateScrollEffects();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      var active = document.querySelector(".nav-link.is-active");
      if (active) positionNavIndicator(active);
    });
  }
})();
