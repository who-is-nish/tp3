/* ================================================================
   CRISP, DETAILED YELLOW-WHITISH RHODODENDRON TRUSS BUILDER
   - Well-spaced 6-blossom truss (1 crown + 5 outer) + 2 pointed buds
     so every single flower stays distinct with zero blob overlap
   - 5 individually sculpted overlapping ruffled lobes springing from
     a golden-chartreuse fused nectar throat cup
   - Bold dorsal honey-amber freckles, crisp radiating veins & edge AO
   - Prominent butter-cream stamens with dark cinnamon-brown anthers
   - Merged per-material BufferGeometries for fast 60fps rendering
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createRhodoPetalLobeGeometry(width, length) {
    const segU = 10;
    const segV = 12;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      // Narrow trumpet claw widening to a broad rounded scalloped lobe
      const env = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.90);
      const x = u * width * 0.5 * (0.20 + 0.94 * env);

      // Deep concave bowl at throat flaring gracefully outward + crisp ruffled rim
      const flare = Math.pow(v, 1.38) * length * 0.86;
      const cup = -(1 - u * u) * 0.026 * Math.sin(v * Math.PI * 0.92);
      const ruffle = v > 0.58
        ? Math.sin(u * Math.PI * 2.5) * Math.pow((v - 0.58) / 0.42, 1.25) * 0.018
        : 0;
      const y = v * length * 0.62;
      const z = flare + cup + ruffle;

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createStamenCurve(len, bend, spread) {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.008, 0.006),
      new THREE.Vector3(0, len * 0.42, spread * 0.46),
      new THREE.Vector3(0, len * 0.78, spread * 0.95 + bend),
      new THREE.Vector3(0, len * 1.04, spread * 1.24)
    ]);
  }

  BouquetApp.createRhodoSharedGeos = function () {
    const { createLeafGeometry, mergeGeometries, makeTransform } = BouquetApp.geoHelpers;

    const lobeBase = createRhodoPetalLobeGeometry(0.155, 0.172);
    const throatBase = new THREE.CylinderGeometry(0.044, 0.016, 0.068, 12, 1, true);
    const calyxBase = new THREE.CylinderGeometry(0.026, 0.012, 0.042, 6);
    const pedicelBase = new THREE.CylinderGeometry(0.009, 0.007, 0.135, 5);
    const filBase = new THREE.TubeGeometry(createStamenCurve(0.145, 0.018, 0.048), 6, 0.0034, 4, false);
    const antBase = new THREE.SphereGeometry(0.0095, 5, 4);
    const pistilBase = new THREE.TubeGeometry(createStamenCurve(0.172, 0.022, 0.056), 6, 0.0042, 4, false);
    const stigmaBase = new THREE.SphereGeometry(0.011, 5, 4);
    const budBase = new THREE.SphereGeometry(0.044, 8, 7);
    const leafBase = createLeafGeometry(0.36, 0.13, 0.24, 0.12);

    // Well-spaced truss so every blossom reads crisply without crashing into neighbors
    const placements = [
      { angle: 0.2,                 r: 0.0,  y: 0.23, tilt: 0.06, scale: 1.06 },
      { angle: 0,                   r: 0.19, y: 0.10, tilt: 0.88, scale: 0.96 },
      { angle: (Math.PI * 2) / 5,   r: 0.19, y: 0.09, tilt: 0.90, scale: 0.95 },
      { angle: (Math.PI * 4) / 5,   r: 0.19, y: 0.10, tilt: 0.88, scale: 0.96 },
      { angle: (Math.PI * 6) / 5,   r: 0.19, y: 0.09, tilt: 0.90, scale: 0.95 },
      { angle: (Math.PI * 8) / 5,   r: 0.19, y: 0.10, tilt: 0.88, scale: 0.96 }
    ];

    const lightLobes = [];
    const freckledLobes = [];
    const throats = [];
    const calyxes = [];
    const stamens = [];
    const anthers = [];
    const buds = [];
    const leaves = [];

    placements.forEach((p) => {
      const mYaw = makeTransform([0, 0, 0], [0, p.angle, 0], 1);
      calyxes.push({
        geo: pedicelBase,
        matrix: new THREE.Matrix4().multiplyMatrices(
          mYaw,
          makeTransform([0, p.y * 0.48, p.r * 0.48], [p.tilt * 0.72, 0, 0], 1)
        )
      });

      const mBloom = new THREE.Matrix4().multiplyMatrices(
        mYaw,
        makeTransform([0, p.y, p.r], [p.tilt, p.angle * 0.30, 0], p.scale)
      );

      throats.push({
        geo: throatBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, 0.022, 0], [0, 0, 0], 1))
      });
      calyxes.push({
        geo: calyxBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, -0.020, 0], [0, 0, 0], 1))
      });

      // 5 clearly separated overlapping scalloped petals (2 upper carry heavy freckles!)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const mLobe = new THREE.Matrix4().multiplyMatrices(
          mBloom,
          makeTransform([Math.sin(a) * 0.020, 0.018, Math.cos(a) * 0.020], [0.06, a, (i % 2 === 0 ? 0.04 : -0.04)], 1)
        );
        if (i === 0 || i === 1) {
          freckledLobes.push({ geo: lobeBase, matrix: mLobe });
        } else {
          lightLobes.push({ geo: lobeBase, matrix: mLobe });
        }
      }

      // 8 prominent butter-cream curved stamens with dark cinnamon-brown anthers
      for (let s = 0; s < 8; s++) {
        const sa = (s / 8) * Math.PI * 2 + 0.18;
        const stScale = 0.86 + (s % 2) * 0.16;
        const mSt = new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, 0.008, 0], [0, sa, 0], stScale));
        stamens.push({ geo: filBase, matrix: mSt });
        anthers.push({
          geo: antBase,
          matrix: new THREE.Matrix4().multiplyMatrices(mSt, makeTransform([0, 0.151, 0.060], [0.42, 0, 0], [0.85, 0.72, 1.45]))
        });
      }

      // 1 longer arching central pistil with olive-amber stigma knob
      const mPis = new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, 0.008, 0], [0.08, 0.4, 0], 1));
      stamens.push({ geo: pistilBase, matrix: mPis });
      anthers.push({
        geo: stigmaBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mPis, makeTransform([0, 0.178, 0.070], [0, 0, 0], [1.05, 0.9, 1.05]))
      });
    });

    // 2 pointed creamy-yellow unopened flower buds nestled clearly between outer bells
    [0.62, 3.76].forEach((a) => {
      const mYaw = makeTransform([0, 0, 0], [0, a, 0], 1);
      buds.push({
        geo: budBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.15, 0.16], [0.76, 0, 0], [0.72, 1.55, 0.72]))
      });
      calyxes.push({
        geo: calyxBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.125, 0.125], [0.76, 0, 0], 0.9))
      });
    });

    // Rosette of 7 glossy dark-emerald evergreen leaves framing the bright truss
    for (let l = 0; l < 7; l++) {
      const a = (l / 7) * Math.PI * 2 + 0.30;
      leaves.push({
        geo: leafBase,
        matrix: new THREE.Matrix4().multiplyMatrices(
          makeTransform([0, 0, 0], [0, a, 0], 1),
          makeTransform([0, -0.02, 0.07], [-1.24 + (l % 2) * 0.12, 0, 0], 0.96 + (l % 3) * 0.08)
        )
      });
    }

    return {
      lightLobesGeo: mergeGeometries(lightLobes),
      freckledLobesGeo: mergeGeometries(freckledLobes),
      throatsGeo: mergeGeometries(throats),
      calyxesGeo: mergeGeometries(calyxes),
      stamensGeo: mergeGeometries(stamens),
      anthersGeo: mergeGeometries(anthers),
      budsGeo: mergeGeometries(buds),
      leavesGeo: mergeGeometries(leaves)
    };
  };

  BouquetApp.createRhododendronTruss = function (textures, shared) {
    const { createAuraSprite, tagFlowerDescendants } = BouquetApp.geoHelpers;
    const group = new THREE.Group();

    const lightLobeMat = new THREE.MeshStandardMaterial({
      map: textures.rhodoPetal,
      bumpMap: textures.petalBump,
      bumpScale: 0.022,
      emissive: 0xd4b84a,
      emissiveIntensity: 0.02,
      roughness: 0.56,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    lightLobeMat.userData.baseEmissive = lightLobeMat.emissiveIntensity;

    const freckledLobeMat = new THREE.MeshStandardMaterial({
      map: textures.rhodoFreckled,
      bumpMap: textures.petalBump,
      bumpScale: 0.022,
      emissive: 0xd4b84a,
      emissiveIntensity: 0.02,
      roughness: 0.56,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    freckledLobeMat.userData.baseEmissive = freckledLobeMat.emissiveIntensity;

    const throatMat = new THREE.MeshStandardMaterial({
      color: 0xc8b93a,
      emissive: 0x857816,
      emissiveIntensity: 0.03,
      roughness: 0.62,
      side: THREE.DoubleSide
    });
    throatMat.userData.baseEmissive = throatMat.emissiveIntensity;

    const budMat = new THREE.MeshStandardMaterial({
      color: 0xead88c,
      emissive: 0xa1882a,
      emissiveIntensity: 0.03,
      roughness: 0.52
    });
    budMat.userData.baseEmissive = budMat.emissiveIntensity;

    const stamenMat = new THREE.MeshStandardMaterial({
      color: 0xf7e8a4,
      emissive: 0x9a7b16,
      emissiveIntensity: 0.06,
      roughness: 0.50
    });
    const antherMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0x5c2608,
      emissiveIntensity: 0.08,
      roughness: 0.54
    });
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x204d2d, roughness: 0.62 });
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.rhodoLeaf,
      color: 0x2f6841,
      roughness: 0.30,
      clearcoat: 0.32,
      clearcoatRoughness: 0.32,
      side: THREE.DoubleSide
    });

    group.add(new THREE.Mesh(shared.lightLobesGeo, lightLobeMat));
    group.add(new THREE.Mesh(shared.freckledLobesGeo, freckledLobeMat));
    group.add(new THREE.Mesh(shared.throatsGeo, throatMat));
    group.add(new THREE.Mesh(shared.budsGeo, budMat));
    group.add(new THREE.Mesh(shared.stamensGeo, stamenMat));
    group.add(new THREE.Mesh(shared.anthersGeo, antherMat));
    group.add(new THREE.Mesh(shared.calyxesGeo, calyxMat));
    group.add(new THREE.Mesh(shared.leavesGeo, leafMat));

    const aura = createAuraSprite(textures.glow, 0xfacc15, 1.05, 0);
    aura.visible = false;
    aura.position.set(0, 0.14, 0);
    group.add(aura);

    group.userData.flowerInfo = {
      name: 'Yellow-Whitish Rhododendron',
      sparkleColor: 0xfef08a,
      aura: aura,
      materials: [lightLobeMat, freckledLobeMat, throatMat, budMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  };
})(window);
