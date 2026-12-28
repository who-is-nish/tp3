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
      grad.addColorStop(0.00, '#c2416d');
      grad.addColorStop(0.16, '#ec84a7');
      grad.addColorStop(0.38, '#fce7f0');
      grad.addColorStop(0.72, '#fff9fb');
      grad.addColorStop(0.92, '#f9a8c9');
      grad.addColorStop(1.00, '#e36496');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle glowing translucent wavy margin edge
    const edgeGlow = ctx.createLinearGradient(0, 0, size, 0);
    edgeGlow.addColorStop(0.00, variant === 'red' ? 'rgba(255,215,222,0.55)' : 'rgba(244,114,160,0.45)');
    edgeGlow.addColorStop(0.14, 'rgba(255,255,255,0)');
    edgeGlow.addColorStop(0.86, 'rgba(255,255,255,0)');
    edgeGlow.addColorStop(1.00, variant === 'red' ? 'rgba(255,215,222,0.55)' : 'rgba(244,114,160,0.45)');
    ctx.fillStyle = edgeGlow;
    ctx.fillRect(0, 0, size, size);

    // Fine raised central midrib & crinkled parallel veins
    ctx.strokeStyle = variant === 'red' ? 'rgba(255,232,236,0.48)' : 'rgba(220,90,140,0.34)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, size);
    ctx.lineTo(128, 0);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = variant === 'red' ? 'rgba(255,190,202,0.24)' : 'rgba(230,130,170,0.22)';
    for (let i = -7; i <= 7; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(128 + i * 14, size);
      for (let y = size; y >= 0; y -= 16) {
        ctx.lineTo(128 + i * 16 + Math.sin(y * 0.14) * 3.5, y);
      }
      ctx.stroke();
    }

    addVelvetGrain(ctx, size, 0.035);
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
      grad.addColorStop(0.00, '#e5d48a');
      grad.addColorStop(0.16, '#f8ecc2');
      grad.addColorStop(0.54, '#fffaf0');
      grad.addColorStop(0.84, '#ffe4e9');
      grad.addColorStop(1.00, '#f48fb1');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Authentic feathered flame streaks radiating up from the base
    for (let i = -9; i <= 9; i++) {
      const xBase = 128 + i * 7;
      const xTop = 128 + i * 16;
      const streak = ctx.createLinearGradient(xBase, size, xTop, 10);
      if (variant === 'cream') {
        streak.addColorStop(0, 'rgba(235, 195, 110, 0.28)');
        streak.addColorStop(0.55, 'rgba(255, 255, 255, 0.14)');
        streak.addColorStop(1, 'rgba(244, 114, 160, 0.36)');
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
      blotch.addColorStop(0, 'rgba(230, 198, 72, 0.72)');
      blotch.addColorStop(0.65, 'rgba(245, 224, 145, 0.25)');
      blotch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = blotch;
    ctx.fillRect(0, size - 78, size, 78);

    // Side edge ambient occlusion for sculpted cup separation
    const sideShade = ctx.createLinearGradient(0, 0, size, 0);
    sideShade.addColorStop(0.00, 'rgba(0, 0, 0, 0.20)');
    sideShade.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(1.00, 'rgba(0, 0, 0, 0.20)');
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

  function createRhododendronCorollaTexture() {
    const size = 256;
    const { canvas, ctx } = createCanvas(size);

    // Wraparound UV texture for continuous 5-lobed fused bell:
    // v=0 (bottom) = slender butter-yellow nectar throat; v=1 (top) = ivory-white ruffled lip
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0.00, '#c2c84b');
    grad.addColorStop(0.18, '#e8dc62');
    grad.addColorStop(0.38, '#fcf2a4');
    grad.addColorStop(0.62, '#fffce0');
    grad.addColorStop(0.84, '#fffef7');
    grad.addColorStop(1.00, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Soft vertical crease shadows between the 5 scalloped lobes
    for (let k = 0; k < 5; k++) {
      const cx = ((k + 0.5) / 5) * size;
      const g = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
      g.addColorStop(0, 'rgba(170, 148, 60, 0)');
      g.addColorStop(0.5, 'rgba(165, 145, 58, 0.24)');
      g.addColorStop(1, 'rgba(170, 148, 60, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 18, 0, 36, size);
    }

    // Authentic fine throat veining converging toward base
    ctx.strokeStyle = 'rgba(196, 165, 48, 0.22)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 40; i++) {
      const x = (i / 40) * size;
      ctx.beginPath();
      ctx.moveTo(x, size);
      ctx.lineTo(x + Math.sin(i * 1.4) * 3, 18);
      ctx.stroke();
    }

    // Honey-amber & olive-ochre nectar-guide speckles concentrated on the upper dorsal lobe (u ~ 0.1)
    const dorsalX = size * 0.10;
    for (let i = 0; i < 65; i++) {
      const dx = (Math.random() - 0.5) * 38;
      const dy = Math.random() * 115;
      const fx = (dorsalX + dx + size) % size;
      const fy = size - 55 - dy;
      const r = 1.2 + Math.random() * 2.1;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(161, 98, 7, 0.62)' : 'rgba(190, 140, 22, 0.58)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, r * 0.78, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faint warm-blush edge kiss on outer scalloped tips
    const lip = ctx.createLinearGradient(0, 0, 0, 20);
    lip.addColorStop(0, 'rgba(255, 244, 214, 0.55)');
    lip.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = lip;
    ctx.fillRect(0, 0, size, 20);

    addVelvetGrain(ctx, size, 0.025);
    const tex = finalizeTex(canvas, true);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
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
      rhodoCorolla: createRhododendronCorollaTexture(),
      leaf: createLeafTexture('tulip'),
      rhodoLeaf: createLeafTexture('rhodo'),
      butterflyCyan: createButterflyWingTexture({ inner: '#e0f2fe', mid: '#38bdf8', outer: '#0284c7' }),
      butterflyPink: createButterflyWingTexture({ inner: '#fff1f2', mid: '#f9a8d4', outer: '#db2777' }),
      butterflyViolet: createButterflyWingTexture({ inner: '#f3e8ff', mid: '#c084fc', outer: '#6d28d9' }),
      butterflyGold: createButterflyWingTexture({ inner: '#fefce8', mid: '#fde047', outer: '#d97706' })
    };
  };
})(window);
