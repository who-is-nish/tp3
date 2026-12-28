/* ================================================================
   REALISTIC PROCEDURAL BOTANICAL & GLOW TEXTURES
   - Spider Lily (crimson-scarlet & blush-pinkish-white) + crinkle bump
   - Tulip (Darwin feathered flame streaks + basal blotch) + silky bump
   - Rhododendron continuous 360° corolla wrap texture (butter-yellow
     throat fading to creamy ivory lobes + honey-amber dorsal freckles)
   - Glaucous tulip leaves & glossy evergreen rhododendron leaves
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createCanvas(size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return { canvas, ctx: canvas.getContext('2d') };
  }

  function addVelvetGrain(ctx, size, alpha) {
    const img = ctx.getImageData(0, 0, size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 255 * alpha;
      data[i] = Math.max(0, Math.min(255, data[i] + n));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
  }

  function finalizeTex(canvas, isColor) {
    const tex = new THREE.CanvasTexture(canvas);
    if (isColor) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createGlowTexture() {
    const { canvas, ctx } = createCanvas(256);
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.24, 'rgba(255, 255, 255, 0.58)');
    g.addColorStop(0.58, 'rgba(255, 255, 255, 0.14)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return finalizeTex(canvas, false);
  }

  function createSparkleTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 52);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.3, 'rgba(255, 255, 255, 0.65)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.quadraticCurveTo(68, 58, 122, 64);
    ctx.quadraticCurveTo(68, 70, 64, 122);
    ctx.quadraticCurveTo(60, 70, 6, 64);
    ctx.quadraticCurveTo(60, 58, 64, 6);
    ctx.closePath();
    ctx.fill();
    return finalizeTex(canvas, false);
  }

  function createHeartTexture() {
    const { canvas, ctx } = createCanvas(128);
    ctx.save();
    ctx.shadowColor = 'rgba(255, 180, 215, 0.9)';
    ctx.shadowBlur = 14;
    const grad = ctx.createLinearGradient(64, 24, 64, 108);
    grad.addColorStop(0, '#ffe4e6');
    grad.addColorStop(0.55, '#fb7185');
    grad.addColorStop(1, '#f472b6');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(64, 104);
    ctx.bezierCurveTo(18, 76, 16, 40, 38, 28);
    ctx.bezierCurveTo(52, 20, 62, 30, 64, 38);
    ctx.bezierCurveTo(66, 30, 76, 20, 90, 28);
    ctx.bezierCurveTo(112, 40, 110, 76, 64, 104);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return finalizeTex(canvas, false);
  }

  function createSpiderLilyTexture(variant) {
    const size = 256;
    const { canvas, ctx } = createCanvas(size);
    const grad = ctx.createLinearGradient(128, size, 128, 0);

    if (variant === 'red') {
      grad.addColorStop(0.00, '#5f0418');
      grad.addColorStop(0.18, '#a61229');
      grad.addColorStop(0.48, '#dc1f3d');
      grad.addColorStop(0.78, '#f43f5e');
      grad.addColorStop(0.94, '#fb7185');
      grad.addColorStop(1.00, '#ffd1d9');
    } else {
      // Richer rose-to-pearl contrast so pinkish-white ribbons stay crisp & detailed
      grad.addColorStop(0.00, '#9d1d4d');
      grad.addColorStop(0.18, '#db4f82');
      grad.addColorStop(0.38, '#f3c1d4');
      grad.addColorStop(0.66, '#f6ebf0');
      grad.addColorStop(0.88, '#f4a3c3');
      grad.addColorStop(1.00, '#cc3d73');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Shaded translucent border edges so curled wavy ribbons pop cleanly
    const edgeShade = ctx.createLinearGradient(0, 0, size, 0);
    if (variant === 'red') {
      edgeShade.addColorStop(0.00, 'rgba(255,215,222,0.55)');
      edgeShade.addColorStop(0.14, 'rgba(255,255,255,0)');
      edgeShade.addColorStop(0.86, 'rgba(255,255,255,0)');
      edgeShade.addColorStop(1.00, 'rgba(255,215,222,0.55)');
    } else {
      edgeShade.addColorStop(0.00, 'rgba(180,55,105,0.68)');
      edgeShade.addColorStop(0.16, 'rgba(220,105,150,0.18)');
      edgeShade.addColorStop(0.50, 'rgba(255,255,255,0)');
      edgeShade.addColorStop(0.84, 'rgba(220,105,150,0.18)');
      edgeShade.addColorStop(1.00, 'rgba(180,55,105,0.68)');
    }
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, size, size);

    // Crisp raised central midrib & crinkled parallel veins
    ctx.strokeStyle = variant === 'red' ? 'rgba(255,232,236,0.52)' : 'rgba(195,52,108,0.66)';
    ctx.lineWidth = variant === 'red' ? 5 : 7;
    ctx.beginPath();
    ctx.moveTo(128, size);
    ctx.lineTo(128, 0);
    ctx.stroke();

    ctx.lineWidth = variant === 'red' ? 1.5 : 2.1;
    ctx.strokeStyle = variant === 'red' ? 'rgba(255,190,202,0.26)' : 'rgba(185,68,118,0.40)';
    for (let i = -7; i <= 7; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(128 + i * 14, size);
      for (let y = size; y >= 0; y -= 16) {
        ctx.lineTo(128 + i * 16 + Math.sin(y * 0.14) * 3.5, y);
      }
      ctx.stroke();
    }

    addVelvetGrain(ctx, size, 0.04);
    return finalizeTex(canvas, true);
  }

  function createTulipPetalTexture(variant) {
    const size = 256;
    const { canvas, ctx } = createCanvas(size);
    const grad = ctx.createLinearGradient(128, size, 128, 0);

    if (variant === 'pink') {
      grad.addColorStop(0.00, '#e8dcc0');
      grad.addColorStop(0.12, '#fbd0e2');
      grad.addColorStop(0.40, '#f06ba6');
      grad.addColorStop(0.76, '#e04182');
      grad.addColorStop(0.94, '#fb9cc2');
      grad.addColorStop(1.00, '#ffe4ef');
    } else if (variant === 'red') {
      grad.addColorStop(0.00, '#1e0610');
      grad.addColorStop(0.12, '#5c091e');
      grad.addColorStop(0.42, '#a80f32');
      grad.addColorStop(0.78, '#d91a41');
      grad.addColorStop(0.95, '#fb5b75');
      grad.addColorStop(1.00, '#ff9aa8');
    } else {
      // Soft butter-ivory cream (avoids flat pure-white clipping) with clear rose flame lip
      grad.addColorStop(0.00, '#c7ab48');
      grad.addColorStop(0.16, '#e6d388');
      grad.addColorStop(0.50, '#f2e9d2');
      grad.addColorStop(0.80, '#f2c8d4');
      grad.addColorStop(1.00, '#dc6b96');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Authentic feathered flame streaks radiating up from the base
    for (let i = -9; i <= 9; i++) {
      const xBase = 128 + i * 7;
      const xTop = 128 + i * 16;
      const streak = ctx.createLinearGradient(xBase, size, xTop, 10);
      if (variant === 'cream') {
        streak.addColorStop(0, 'rgba(176, 134, 34, 0.42)');
        streak.addColorStop(0.52, 'rgba(205, 168, 128, 0.22)');
        streak.addColorStop(1, 'rgba(210, 82, 132, 0.56)');
      } else if (variant === 'red') {
        streak.addColorStop(0, 'rgba(30, 4, 12, 0.36)');
        streak.addColorStop(0.5, 'rgba(255, 90, 120, 0.14)');
        streak.addColorStop(1, 'rgba(255, 210, 218, 0.26)');
      } else {
        streak.addColorStop(0, 'rgba(255, 238, 190, 0.22)');
        streak.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
        streak.addColorStop(1, 'rgba(255, 224, 238, 0.34)');
      }
      ctx.strokeStyle = streak;
      ctx.lineWidth = 4 + (Math.abs(i) % 3) * 2.5;
      ctx.beginPath();
      ctx.moveTo(xBase, size);
      ctx.quadraticCurveTo(128 + i * 12, 130, xTop, 0);
      ctx.stroke();
    }

    // Deep velvet basal blotch characteristic of real tulip cups
    const blotch = ctx.createRadialGradient(128, size, 8, 128, size, 66);
    if (variant === 'red') {
      blotch.addColorStop(0, 'rgba(18, 6, 20, 0.85)');
      blotch.addColorStop(0.6, 'rgba(58, 12, 32, 0.45)');
      blotch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else if (variant === 'pink') {
      blotch.addColorStop(0, 'rgba(250, 230, 150, 0.65)');
      blotch.addColorStop(0.6, 'rgba(240, 210, 190, 0.22)');
      blotch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      blotch.addColorStop(0, 'rgba(176, 134, 28, 0.82)');
      blotch.addColorStop(0.65, 'rgba(206, 174, 86, 0.36)');
      blotch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = blotch;
    ctx.fillRect(0, size - 78, size, 78);

    // Side edge ambient occlusion for sculpted cup separation
    const sideShade = ctx.createLinearGradient(0, 0, size, 0);
    const ao = variant === 'cream' ? 0.34 : 0.22;
    sideShade.addColorStop(0.00, `rgba(62, 42, 32, ${ao})`);
    sideShade.addColorStop(0.20, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(0.80, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(1.00, `rgba(62, 42, 32, ${ao})`);
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, size, size);

    addVelvetGrain(ctx, size, 0.032);
    return finalizeTex(canvas, true);
  }

  function createPetalBumpTexture(crinkled) {
    const size = 256;
    const { canvas, ctx } = createCanvas(size);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let i = -12; i <= 12; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(232,232,232,0.34)' : 'rgba(48,48,48,0.28)';
      ctx.lineWidth = crinkled ? 2.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(128 + i * 4, size);
      ctx.quadraticCurveTo(128 + i * 11, 128, 128 + i * 9, 0);
      ctx.stroke();
    }

    if (crinkled) {
      for (let y = 8; y < size; y += 11) {
        ctx.strokeStyle = (y % 22 === 8) ? 'rgba(225,225,225,0.28)' : 'rgba(55,55,55,0.24)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(64, y + 6, 192, y - 6, size, y);
        ctx.stroke();
      }
    }

    addVelvetGrain(ctx, size, 0.05);
    return finalizeTex(canvas, false);
  }

  function createRhododendronPetalTexture(freckleStrength) {
    const size = 256;
    const { canvas, ctx } = createCanvas(size);

    // Distinct yellow-chartreuse throat fading into sculpted creamy ivory (no white blowout)
    const grad = ctx.createLinearGradient(128, size, 128, 0);
    grad.addColorStop(0.00, '#8f9b2c');
    grad.addColorStop(0.16, '#cbb936');
    grad.addColorStop(0.36, '#e7d772');
    grad.addColorStop(0.62, '#f0e7c8');
    grad.addColorStop(0.86, '#f4efe0');
    grad.addColorStop(1.00, '#ddd2ad');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Strong soft edge AO so overlapping white-yellow petals separate crisply
    const sideShade = ctx.createLinearGradient(0, 0, size, 0);
    sideShade.addColorStop(0.00, 'rgba(98, 82, 30, 0.44)');
    sideShade.addColorStop(0.18, 'rgba(130, 108, 42, 0.14)');
    sideShade.addColorStop(0.50, 'rgba(255, 255, 255, 0)');
    sideShade.addColorStop(0.82, 'rgba(130, 108, 42, 0.14)');
    sideShade.addColorStop(1.00, 'rgba(98, 82, 30, 0.44)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, size, size);

    // Clear visible golden-olive central midrib & radiating botanical veins
    ctx.strokeStyle = 'rgba(154, 126, 26, 0.56)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(128, size);
    ctx.lineTo(128, 12);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(162, 134, 38, 0.42)';
    ctx.lineWidth = 1.9;
    for (let i = -6; i <= 6; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(128 + i * 5, size);
      ctx.quadraticCurveTo(128 + i * 15, size * 0.52, 128 + i * 21, 8);
      ctx.stroke();
    }

    // Clearly noticeable honey-amber / cinnamon-gold rhododendron freckles
    const dotCount = freckleStrength === 'heavy' ? 56 : 16;
    for (let i = 0; i < dotCount; i++) {
      const spreadX = freckleStrength === 'heavy' ? 116 : 70;
      const fx = 128 + (Math.random() - 0.5) * spreadX;
      const fy = size - 56 - Math.random() * (freckleStrength === 'heavy' ? 142 : 95);
      const r = (freckleStrength === 'heavy' ? 3.2 : 2.3) + Math.random() * 2.6;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(146, 64, 14, 0.80)' : 'rgba(180, 108, 14, 0.72)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, r * 0.82, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft warm-gold edge hairline tracing the scalloped rim
    const topRim = ctx.createLinearGradient(0, 0, 0, 12);
    topRim.addColorStop(0.00, 'rgba(138, 114, 42, 0.42)');
    topRim.addColorStop(1.00, 'rgba(138, 114, 42, 0)');
    ctx.fillStyle = topRim;
    ctx.fillRect(0, 0, size, 12);

    addVelvetGrain(ctx, size, 0.04);
    return finalizeTex(canvas, true);
  }

  function createLeafTexture(variant) {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createLinearGradient(64, 128, 64, 0);
    if (variant === 'rhodo') {
      g.addColorStop(0.00, '#071c10');
      g.addColorStop(0.50, '#133e23');
      g.addColorStop(1.00, '#26613b');
    } else {
      g.addColorStop(0.00, '#14382c');
      g.addColorStop(0.50, '#29604d');
      g.addColorStop(1.00, '#44826d');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = variant === 'rhodo' ? 'rgba(202,228,156,0.52)' : 'rgba(155,212,188,0.28)';
    ctx.lineWidth = variant === 'rhodo' ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(64, 128);
    ctx.lineTo(64, 4);
    ctx.stroke();

    ctx.lineWidth = 1.0;
    for (let y = 18; y < 116; y += 16) {
      ctx.beginPath();
      ctx.moveTo(64, y + 8);
      ctx.quadraticCurveTo(36, y + 2, 12, y - 6);
      ctx.moveTo(64, y + 8);
      ctx.quadraticCurveTo(92, y + 2, 116, y - 6);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 128, 0.025);
    return finalizeTex(canvas, true);
  }

  function createButterflyWingTexture(palette) {
    const { canvas, ctx } = createCanvas(256);
    function traceWingPath() {
      ctx.beginPath();
      ctx.moveTo(4, 118);
      ctx.bezierCurveTo(36, 46, 138, 6, 236, 26);
      ctx.bezierCurveTo(254, 48, 240, 108, 198, 134);
      ctx.bezierCurveTo(164, 146, 118, 142, 4, 134);
      ctx.moveTo(4, 132);
      ctx.bezierCurveTo(96, 134, 178, 148, 206, 186);
      ctx.bezierCurveTo(212, 224, 166, 248, 108, 242);
      ctx.bezierCurveTo(54, 236, 18, 202, 4, 152);
      ctx.closePath();
    }
    ctx.save();
    traceWingPath();
    ctx.clip();
    const grad = ctx.createRadialGradient(28, 128, 10, 140, 128, 220);
    grad.addColorStop(0.00, palette.inner);
    grad.addColorStop(0.55, palette.mid);
    grad.addColorStop(0.88, palette.outer);
    grad.addColorStop(1.00, '#10121c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(12,14,24,0.72)';
    ctx.lineWidth = 3.2;
    [[180,28],[220,48],[222,82],[198,114],[156,130]].forEach(([vx,vy]) => {
      ctx.beginPath(); ctx.moveTo(4,122); ctx.quadraticCurveTo(vx*0.55,(122+vy)*0.5-10,vx,vy); ctx.stroke();
    });
    [[176,164],[188,196],[152,226],[104,234],[58,214]].forEach(([vx,vy]) => {
      ctx.beginPath(); ctx.moveTo(4,136); ctx.quadraticCurveTo(vx*0.55,(136+vy)*0.5+8,vx,vy); ctx.stroke();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    [[216,48,4.5],[220,74,3.8],[206,98,3.2],[184,192,3.6],[156,218,3.2]].forEach(([sx,sy,sr]) => {
      ctx.beginPath(); ctx.arc(sx,sy,sr,0,Math.PI*2); ctx.fill();
    });
    ctx.restore();
    traceWingPath();
    ctx.strokeStyle = 'rgba(12,14,24,0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();
    return finalizeTex(canvas, true);
  }

  BouquetApp.createTextures = function () {
    return {
      glow: createGlowTexture(),
      sparkle: createSparkleTexture(),
      heart: createHeartTexture(),
      spiderLilyRed: createSpiderLilyTexture('red'),
      spiderLilyPinkWhite: createSpiderLilyTexture('pinkWhite'),
      spiderBump: createPetalBumpTexture(true),
      tulipPink: createTulipPetalTexture('pink'),
      tulipRed: createTulipPetalTexture('red'),
      tulipCream: createTulipPetalTexture('cream'),
      petalBump: createPetalBumpTexture(false),
      rhodoPetal: createRhododendronPetalTexture('light'),
      rhodoFreckled: createRhododendronPetalTexture('heavy'),
      leaf: createLeafTexture('tulip'),
      rhodoLeaf: createLeafTexture('rhodo'),
      butterflyCyan: createButterflyWingTexture({ inner: '#e0f2fe', mid: '#38bdf8', outer: '#0284c7' }),
      butterflyPink: createButterflyWingTexture({ inner: '#fff1f2', mid: '#f9a8d4', outer: '#db2777' }),
      butterflyViolet: createButterflyWingTexture({ inner: '#f3e8ff', mid: '#c084fc', outer: '#6d28d9' }),
      butterflyGold: createButterflyWingTexture({ inner: '#fefce8', mid: '#fde047', outer: '#d97706' })
    };
  };
})(window);
