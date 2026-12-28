/* ================================================================
   REALISTIC TULIP (Tulipa) BUILDER
   - Three openness stages: 'bud', 'semi', 'open' for natural life
   - Sculpted waxy-silky goblet petals with gentle lip reflex flare,
     midrib crease, and feathered flame + basal blotch textures
   - 3-lobed stigma pistil + 6 plump maroon-tipped stamens
   - Merged per-material geometries for crisp fast rendering
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createTulipPetalGeometry(width, height, cupRadius, topClose, lipFlare) {
    const segU = 12;
    const segV = 16;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      // Broad silky tulip belly tapering softly to a delicate rounded point
      const widthEnv = Math.sin(Math.pow(v, 0.62) * Math.PI * 0.96);
      const x = u * width * 0.5 * (0.24 + 0.90 * widthEnv);
      const y = v * height;

      // Goblet radial swell + subtle organic lip flare at very top
      const swell = cupRadius * (0.22 + 0.90 * Math.sin(Math.pow(v, 0.70) * Math.PI * 0.88));
      const close = Math.pow(Math.max(0, v - 0.62) / 0.38, 2) * topClose;
      const flare = Math.pow(Math.max(0, v - 0.80) / 0.20, 1.8) * (lipFlare || 0);
      const keel = -(1 - Math.abs(u)) * 0.010 * Math.sin(v * Math.PI);
      const wrap = Math.pow(u, 2) * width * 0.25 * widthEnv;
      const z = swell - close + flare - wrap + keel;

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function buildStagePetals(innerGeo, outerGeo, outerTilt, innerTilt) {
    const { mergeGeometries, makeTransform } = BouquetApp.geoHelpers;
    const entries = [];

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      entries.push({
        geo: innerGeo,
        matrix: makeTransform([0, 0, 0], [innerTilt, a + (i % 2) * 0.04, 0], [1, 0.97 + i * 0.02, 1])
      });
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 3;
      entries.push({
        geo: outerGeo,
        matrix: makeTransform([0, -0.006, 0], [outerTilt, a, (i % 2 === 0 ? 1 : -1) * 0.03], [1.02, 0.99 + (i % 2) * 0.02, 1])
      });
    }
    return mergeGeometries(entries);
  }

  BouquetApp.createTulipSharedGeos = function () {
    const { createLeafGeometry, mergeGeometries, makeTransform } = BouquetApp.geoHelpers;

    const budInner = createTulipPetalGeometry(0.21, 0.36, 0.112, 0.068, 0.005);
    const budOuter = createTulipPetalGeometry(0.23, 0.37, 0.128, 0.062, 0.010);
    const semiInner = createTulipPetalGeometry(0.24, 0.38, 0.136, 0.040, 0.022);
    const semiOuter = createTulipPetalGeometry(0.27, 0.39, 0.158, 0.028, 0.036);
    const openInner = createTulipPetalGeometry(0.25, 0.37, 0.150, 0.010, 0.045);
    const openOuter = createTulipPetalGeometry(0.28, 0.38, 0.175, -0.015, 0.060);

    // Merged plump triangular pistil + 3-lobed pale stigma
    const pistilParts = [
      { geo: new THREE.CylinderGeometry(0.013, 0.019, 0.155, 6), matrix: makeTransform([0, 0.092, 0], [0, 0, 0], 1) }
    ];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      pistilParts.push({
        geo: new THREE.SphereGeometry(0.012, 6, 5),
        matrix: makeTransform([Math.cos(a) * 0.012, 0.172, Math.sin(a) * 0.012], [0, 0, 0], [1.2, 0.65, 1.0])
      });
    }

    // Merged 6 stamen filaments + 6 dark velvety anthers
    const filGeo = new THREE.CylinderGeometry(0.0045, 0.0032, 0.12, 5);
    const antGeo = new THREE.SphereGeometry(0.012, 6, 5);
    const filEntries = [];
    const antEntries = [];
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const mYaw = makeTransform([0, 0, 0], [0, a, 0], 1);
      filEntries.push({
        geo: filGeo,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.072, 0.036], [0.18, 0, 0], 1))
      });
      antEntries.push({
        geo: antGeo,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.140, 0.050], [0.18, 0, 0], [0.85, 1.6, 0.68]))
      });
    }

    // Two smooth clasping glaucous tulip leaves
    const leafBase = createLeafGeometry(0.42, 0.145, 0.22, 0.08);
    const leafEntries = [
      { geo: leafBase, matrix: makeTransform([0, -0.24, 0.02], [0.34, 0.5, 0.04], 1) },
      { geo: leafBase, matrix: makeTransform([0, -0.26, -0.02], [0.38, Math.PI + 0.6, -0.04], [0.95, 0.92, 1]) }
    ];

    return {
      budPetals: buildStagePetals(budInner, budOuter, 0.02, 0.0),
      semiPetals: buildStagePetals(semiInner, semiOuter, 0.09, 0.04),
      openPetals: buildStagePetals(openInner, openOuter, 0.22, 0.12),
      calyx: new THREE.SphereGeometry(0.050, 10, 7),
      pistilGeo: mergeGeometries(pistilParts),
      filamentsGeo: mergeGeometries(filEntries),
      anthersGeo: mergeGeometries(antEntries),
      leavesGeo: mergeGeometries(leafEntries)
    };
  };

  BouquetApp.createTulip = function (variant, textures, shared, stage) {
    const { createAuraSprite, tagFlowerDescendants } = BouquetApp.geoHelpers;
    const group = new THREE.Group();

    let tex = textures.tulipPink;
    let emissiveHex = 0xbe185d;
    let sheenHex = 0xffd6e8;
    let glowHex = 0xf472b6;
    let label = 'Blush Pink Tulip';

    if (variant === 'red') {
      tex = textures.tulipRed;
      emissiveHex = 0x9f1239;
      sheenHex = 0xfda4af;
      glowHex = 0xfb7185;
      label = 'Velvet Red Tulip';
    } else if (variant === 'cream') {
      tex = textures.tulipCream;
      emissiveHex = 0xfce7f3;
      sheenHex = 0xfffbeb;
      glowHex = 0xfef08a;
      label = 'Cream-Blush Tulip';
    }

    const petalMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      bumpMap: textures.petalBump,
      bumpScale: 0.020,
      emissive: emissiveHex,
      emissiveIntensity: variant === 'cream' ? 0.02 : 0.06,
      roughness: variant === 'cream' ? 0.50 : 0.44,
      clearcoat: variant === 'cream' ? 0.10 : 0.18,
      clearcoatRoughness: 0.48,
      sheen: variant === 'cream' ? 0.18 : 0.30,
      sheenColor: new THREE.Color(sheenHex),
      side: THREE.DoubleSide
    });
    petalMat.userData.baseEmissive = petalMat.emissiveIntensity;

    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x3b7a55, roughness: 0.56 });
    const pistilMat = new THREE.MeshStandardMaterial({ color: 0xeef2b8, roughness: 0.52 });
    const filMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.50 });
    const antMat = new THREE.MeshStandardMaterial({ color: 0x2e1320, roughness: 0.62 });
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.leaf,
      color: 0x458068,
      roughness: 0.40,
      clearcoat: 0.18,
      side: THREE.DoubleSide
    });

    const petalsGeo = stage === 'bud'
      ? shared.budPetals
      : (stage === 'open' ? shared.openPetals : shared.semiPetals);

    const calyx = new THREE.Mesh(shared.calyx, calyxMat);
    calyx.scale.set(1, 0.55, 1);
    calyx.position.y = 0.008;
    group.add(calyx);

    group.add(new THREE.Mesh(petalsGeo, petalMat));
    group.add(new THREE.Mesh(shared.pistilGeo, pistilMat));
    group.add(new THREE.Mesh(shared.filamentsGeo, filMat));
    group.add(new THREE.Mesh(shared.anthersGeo, antMat));
    group.add(new THREE.Mesh(shared.leavesGeo, leafMat));

    const aura = createAuraSprite(textures.glow, glowHex, 0.90, 0);
    aura.visible = false;
    aura.position.set(0, 0.19, 0);
    group.add(aura);

    group.userData.flowerInfo = {
      name: label,
      sparkleColor: glowHex,
      aura: aura,
      materials: [petalMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  };
})(window);
