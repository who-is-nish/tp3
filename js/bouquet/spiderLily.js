/* ================================================================
   REALISTIC SPIDER LILY (Lycoris) BUILDER
   - 5-bloom radiating umbel per stem with papery spathe bract collar
   - 6 sharply recurved, crinkled silk-edged tepals per bloom
   - 6 sweeping J-curved upturned stamens + T-shaped golden anthers
   - Merged per-material BufferGeometries for silky 60fps performance
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createSpiderTepalGeometry(length, maxWidth, curlBack, waveFreq) {
    const segU = 6;
    const segV = 18;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      // Slender undulating ribbon widening gently at mid-blade then tapering sharply
      const env = Math.sin(Math.pow(v, 0.54) * Math.PI * 0.96);
      const x = u * maxWidth * 0.5 * (0.24 + 0.90 * env);

      // Authentic crisp crinkled ruffle along both margins
      const edgeRipple = Math.sin(v * Math.PI * waveFreq) * Math.pow(Math.abs(u), 1.25) * 0.017;
      const midPinch = -(1 - u * u) * 0.008 * Math.sin(v * Math.PI);
      const y = Math.sin(v * Math.PI * 0.84) * 0.115 - Math.pow(v, 2.15) * curlBack + edgeRipple + midPinch;
      const z = Math.sin(v * Math.PI * 0.66) * length;

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createStamenCurve(reach, lift, twist) {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.006, 0.008),
      new THREE.Vector3(twist * 0.025, lift * 0.22, reach * 0.34),
      new THREE.Vector3(twist * 0.04, lift * 0.58, reach * 0.82),
      new THREE.Vector3(twist * 0.02, lift * 1.06, reach * 1.04)
    ]);
  }

  function buildSingleBloomEntries(primitives, matrix) {
    const tepalEntries = [];
    const stamenEntries = [];
    const antherEntries = [];
    const tubeEntries = [];

    const mTube = new THREE.Matrix4().multiplyMatrices(
      matrix,
      BouquetApp.geoHelpers.makeTransform([0, -0.022, 0], [0, 0, 0], 1)
    );
    tubeEntries.push({ geo: primitives.tube, matrix: mTube });

    const mOvary = new THREE.Matrix4().multiplyMatrices(
      matrix,
      BouquetApp.geoHelpers.makeTransform([0, -0.056, 0], [0, 0, 0], [1, 1.35, 1])
    );
    tubeEntries.push({ geo: primitives.ovary, matrix: mOvary });

    // 6 graceful recurved rippled tepals with slight alternating curl & twist
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tilt = i % 2 === 0 ? 0.04 : -0.05;
      const twist = (i % 2 === 0 ? 1 : -1) * 0.08;
      const mTep = new THREE.Matrix4().multiplyMatrices(
        matrix,
        BouquetApp.geoHelpers.makeTransform([Math.sin(a) * 0.010, 0.005, Math.cos(a) * 0.010], [tilt, a, twist], 1)
      );
      tepalEntries.push({ geo: i % 2 === 0 ? primitives.tepalA : primitives.tepalB, matrix: mTep });
    }

    // 6 sweeping J-curved upturned stamens + T-shaped versatile anthers
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + 0.25;
      const rx = 0.06 * Math.sin(s * 2.1);
      const mFil = new THREE.Matrix4().multiplyMatrices(
        matrix,
        BouquetApp.geoHelpers.makeTransform([0, 0, 0], [rx, a, 0], 1)
      );
      stamenEntries.push({ geo: primitives.stamen, matrix: mFil });

      const tipLocal = BouquetApp.geoHelpers.makeTransform([0.004, 0.264, 0.302], [0.55, 0, Math.PI * 0.5], [0.75, 0.6, 1.8]);
      const mAnt = new THREE.Matrix4().multiplyMatrices(mFil, tipLocal);
      antherEntries.push({ geo: primitives.anther, matrix: mAnt });
    }

    // 1 slightly longer arching style/pistil
    const mPistil = new THREE.Matrix4().multiplyMatrices(
      matrix,
      BouquetApp.geoHelpers.makeTransform([0, 0, 0], [0.05, 0.9, 0], 1)
    );
    stamenEntries.push({ geo: primitives.pistil, matrix: mPistil });

    return { tepalEntries, stamenEntries, antherEntries, tubeEntries };
  }

  BouquetApp.createSpiderLilySharedGeos = function () {
    const { mergeGeometries, makeTransform } = BouquetApp.geoHelpers;

    const primitives = {
      tepalA: createSpiderTepalGeometry(0.29, 0.060, 0.21, 7.2),
      tepalB: createSpiderTepalGeometry(0.26, 0.054, 0.18, 6.4),
      tube: new THREE.CylinderGeometry(0.015, 0.009, 0.058, 6),
      ovary: new THREE.SphereGeometry(0.015, 6, 5),
      stamen: new THREE.TubeGeometry(createStamenCurve(0.29, 0.25, 0.20), 10, 0.0036, 4, false),
      pistil: new THREE.TubeGeometry(createStamenCurve(0.34, 0.29, -0.16), 10, 0.0042, 4, false),
      anther: new THREE.SphereGeometry(0.0105, 5, 4),
      pedicel: new THREE.CylinderGeometry(0.009, 0.006, 0.115, 5),
      bract: new THREE.PlaneGeometry(0.062, 0.135, 2, 4)
    };

    // Assemble a lush 5-bloom radiating Lycoris umbel merged by material
    const umbelNodes = [
      { angle: 0,                  tilt: 0.48, r: 0.068, y: 0.088, scale: 0.95 },
      { angle: (Math.PI * 2) / 5,  tilt: 0.56, r: 0.072, y: 0.074, scale: 0.92 },
      { angle: (Math.PI * 4) / 5,  tilt: 0.52, r: 0.070, y: 0.082, scale: 0.94 },
      { angle: (Math.PI * 6) / 5,  tilt: 0.58, r: 0.072, y: 0.072, scale: 0.90 },
      { angle: (Math.PI * 8) / 5,  tilt: 0.50, r: 0.068, y: 0.085, scale: 0.93 }
    ];

    const tepals = [];
    const stamens = [];
    const anthers = [];
    const tubes = [];
    const bracts = [];

    umbelNodes.forEach((node) => {
      const mYaw = makeTransform([0, 0, 0], [0, node.angle, 0], 1);
      const mPed = new THREE.Matrix4().multiplyMatrices(
        mYaw,
        makeTransform([0, 0.028, 0.032], [0.52, 0, 0], 1)
      );
      tubes.push({ geo: primitives.pedicel, matrix: mPed });

      const mBloom = new THREE.Matrix4().multiplyMatrices(
        mYaw,
        makeTransform([0, node.y, node.r], [node.tilt, 0, 0], node.scale)
      );
      const b = buildSingleBloomEntries(primitives, mBloom);
      tepals.push(...b.tepalEntries);
      stamens.push(...b.stamenEntries);
      anthers.push(...b.antherEntries);
      tubes.push(...b.tubeEntries);
    });

    // Two delicate papery spathe bracts right beneath the umbel
    for (let k = 0; k < 2; k++) {
      const mBract = makeTransform([0, -0.025, 0], [0.65, k * Math.PI + 0.4, 0], [1, 1, 1]);
      bracts.push({ geo: primitives.bract, matrix: mBract });
    }

    return {
      tepalsGeo: mergeGeometries(tepals),
      stamensGeo: mergeGeometries(stamens),
      anthersGeo: mergeGeometries(anthers),
      tubesGeo: mergeGeometries(tubes),
      bractsGeo: mergeGeometries(bracts)
    };
  };

  BouquetApp.createSpiderLily = function (variant, textures, shared) {
    const { createAuraSprite, tagFlowerDescendants } = BouquetApp.geoHelpers;
    const isRed = variant === 'red';
    const group = new THREE.Group();

    const tepalMat = new THREE.MeshPhysicalMaterial({
      map: isRed ? textures.spiderLilyRed : textures.spiderLilyPinkWhite,
      bumpMap: textures.spiderBump,
      bumpScale: 0.022,
      emissive: isRed ? 0x9f1239 : 0xbe185d,
      emissiveIntensity: isRed ? 0.10 : 0.03,
      roughness: isRed ? 0.48 : 0.54,
      sheen: isRed ? 0.35 : 0.20,
      sheenColor: new THREE.Color(isRed ? 0xfda4af : 0xf4a3c3),
      side: THREE.DoubleSide
    });
    tepalMat.userData.baseEmissive = tepalMat.emissiveIntensity;

    const stamenMat = new THREE.MeshStandardMaterial({
      color: isRed ? 0xfb5b75 : 0xe879a5,
      emissive: isRed ? 0xe11d48 : 0xbe185d,
      emissiveIntensity: isRed ? 0.16 : 0.06,
      roughness: 0.46
    });
    stamenMat.userData.baseEmissive = stamenMat.emissiveIntensity;

    const antherMat = new THREE.MeshStandardMaterial({
      color: isRed ? 0xf59e0b : 0xd97706,
      emissive: 0x92400e,
      emissiveIntensity: 0.14,
      roughness: 0.44
    });
    antherMat.userData.baseEmissive = antherMat.emissiveIntensity;

    const tubeMat = new THREE.MeshStandardMaterial({
      color: isRed ? 0x567048 : 0x628056,
      roughness: 0.60
    });

    const bractMat = new THREE.MeshStandardMaterial({
      color: 0xd6c3a5,
      roughness: 0.78,
      side: THREE.DoubleSide
    });

    group.add(new THREE.Mesh(shared.tepalsGeo, tepalMat));
    group.add(new THREE.Mesh(shared.stamensGeo, stamenMat));
    group.add(new THREE.Mesh(shared.anthersGeo, antherMat));
    group.add(new THREE.Mesh(shared.tubesGeo, tubeMat));
    group.add(new THREE.Mesh(shared.bractsGeo, bractMat));

    const glowHex = isRed ? 0xfb4b68 : 0xf9a8d4;
    const aura = createAuraSprite(textures.glow, glowHex, 1.05, 0);
    aura.visible = false;
    aura.position.set(0, 0.14, 0);
    group.add(aura);

    group.userData.flowerInfo = {
      name: isRed ? 'Red Spider Lily' : 'Pinkish-White Spider Lily',
      sparkleColor: isRed ? 0xfda4af : 0xfce7f3,
      aura: aura,
      materials: [tepalMat, stamenMat, antherMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  };
})(window);
