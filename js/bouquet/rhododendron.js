/* ================================================================
   REALISTIC YELLOW-WHITISH RHODODENDRON TRUSS BUILDER
   - Seamless fused 5-lobed ruffled porcelain bell/trumpet corolla
     (continuous parametric tube-to-scalloped-lobes geometry)
   - Full rounded 8-blossom truss + 2 unopened pointed creamy buds
   - 10 gracefully curved stamens + golden anthers + 1 pistil per bell
   - Glossy dark-emerald rosette of 7 evergreen leathery leaves
   - Merged per-material BufferGeometries for silky 60fps performance
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createRhodoCorollaGeometry() {
    const radialSegs = 40;
    const heightSegs = 12;
    const geo = new THREE.PlaneGeometry(1, 1, radialSegs, heightSegs);
    const pos = geo.attributes.position;
    const uvs = geo.attributes.uv;

    for (let i = 0; i < pos.count; i++) {
      const u = uvs.getX(i); // [0, 1] wraps 360 deg
      const v = uvs.getY(i); // [0, 1] throat base -> ruffled rim
      const theta = u * Math.PI * 2;

      // 5 deeply scalloped rounded lobes + delicate secondary edge ruffle
      const lobeWave = Math.cos(theta * 5);
      const ruffle = Math.sin(theta * 10 + 0.4) * 0.008 * Math.pow(Math.max(0, v - 0.65) / 0.35, 1.3);

      // Smooth slender fused tube flaring into wide rounded porcelain bell
      const baseTube = 0.017 + 0.018 * v;
      const bellFlare = Math.pow(v, 1.85) * 0.118;
      const lobeSpread = Math.pow(Math.max(0, v - 0.48) / 0.52, 1.45) * (0.022 + 0.018 * lobeWave);
      const radius = baseTube + bellFlare + lobeSpread;

      // Lobes arch slightly back/outward at rim with scalloped dips between lobes
      const yBase = v * 0.132 - Math.pow(Math.max(0, v - 0.72) / 0.28, 2) * 0.024;
      const scallopY = Math.pow(Math.max(0, v - 0.65) / 0.35, 1.2) * lobeWave * 0.016;
      const y = yBase + scallopY + ruffle;

      pos.setXYZ(i, Math.cos(theta) * radius, y, Math.sin(theta) * radius);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createStamenCurve(len, bend, spread) {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.008, 0.005),
      new THREE.Vector3(0, len * 0.42, spread * 0.45),
      new THREE.Vector3(0, len * 0.78, spread * 0.92 + bend),
      new THREE.Vector3(0, len * 1.04, spread * 1.15)
    ]);
  }

  BouquetApp.createRhodoSharedGeos = function () {
    const { createLeafGeometry, mergeGeometries, makeTransform } = BouquetApp.geoHelpers;

    const corollaBase = createRhodoCorollaGeometry();
    const calyxBase = new THREE.CylinderGeometry(0.023, 0.012, 0.038, 6);
    const pedicelBase = new THREE.CylinderGeometry(0.0075, 0.0065, 0.115, 5);
    const filBase = new THREE.TubeGeometry(createStamenCurve(0.125, 0.014, 0.038), 6, 0.0022, 4, false);
    const antBase = new THREE.SphereGeometry(0.0068, 5, 4);
    const budBase = new THREE.SphereGeometry(0.042, 8, 7);
    const leafBase = createLeafGeometry(0.35, 0.125, 0.24, 0.12);

    // Full dome truss: 1 upright crown + 4 upper-mid + 3 lower-outer flaring = 8 lush bells
    const placements = [
      { angle: 0.2,  r: 0.0,  y: 0.195, tilt: 0.04, scale: 1.06 },
      { angle: 0.0,  r: 0.13, y: 0.130, tilt: 0.52, scale: 0.98 },
      { angle: 1.57, r: 0.13, y: 0.125, tilt: 0.54, scale: 0.95 },
      { angle: 3.14, r: 0.13, y: 0.132, tilt: 0.50, scale: 0.97 },
      { angle: 4.71, r: 0.13, y: 0.126, tilt: 0.55, scale: 0.94 },
      { angle: 0.78, r: 0.18, y: 0.055, tilt: 0.96, scale: 0.92 },
      { angle: 2.88, r: 0.18, y: 0.058, tilt: 0.94, scale: 0.93 },
      { angle: 4.98, r: 0.18, y: 0.052, tilt: 0.98, scale: 0.90 }
    ];

    const corollas = [];
    const calyxes = [];
    const stamens = [];
    const anthers = [];
    const buds = [];
    const leaves = [];

    placements.forEach((p) => {
      const mYaw = makeTransform([0, 0, 0], [0, p.angle, 0], 1);
      calyxes.push({
        geo: pedicelBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, p.y * 0.48, p.r * 0.48], [p.tilt * 0.78, 0, 0], 1))
      });

      const mBloom = new THREE.Matrix4().multiplyMatrices(
        mYaw,
        makeTransform([0, p.y, p.r], [p.tilt, p.angle * 0.35, 0], p.scale)
      );
      corollas.push({ geo: corollaBase, matrix: mBloom });
      calyxes.push({
        geo: calyxBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, -0.014, 0], [0, 0, 0], 1))
      });

      // 8 sweeping creamy-yellow stamens inside each fused bell
      for (let s = 0; s < 8; s++) {
        const sa = (s / 8) * Math.PI * 2 + 0.2;
        const mSt = new THREE.Matrix4().multiplyMatrices(mBloom, makeTransform([0, 0, 0], [0, sa, 0], 0.85 + (s % 2) * 0.18));
        stamens.push({ geo: filBase, matrix: mSt });
        anthers.push({
          geo: antBase,
          matrix: new THREE.Matrix4().multiplyMatrices(mSt, makeTransform([0, 0.130, 0.044], [0.4, 0, 0], [0.85, 0.7, 1.4]))
        });
      }
    });

    // 2 unopened pointed creamy-yellow-peach flower buds peeking out
    [1.82, 3.92].forEach((a) => {
      const mYaw = makeTransform([0, 0, 0], [0, a, 0], 1);
      buds.push({
        geo: budBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.09, 0.18], [0.85, 0, 0], [0.76, 1.55, 0.76]))
      });
      calyxes.push({
        geo: calyxBase,
        matrix: new THREE.Matrix4().multiplyMatrices(mYaw, makeTransform([0, 0.068, 0.145], [0.85, 0, 0], 0.9))
      });
    });

    // Rosette of 7 glossy dark-emerald oblong leaves beneath the truss
    for (let l = 0; l < 7; l++) {
      const a = (l / 7) * Math.PI * 2 + 0.22;
      leaves.push({
        geo: leafBase,
        matrix: new THREE.Matrix4().multiplyMatrices(
          makeTransform([0, 0, 0], [0, a, 0], 1),
          makeTransform([0, -0.02, 0.06], [-1.26 + (l % 2) * 0.12, 0, 0], 0.95 + (l % 3) * 0.08)
        )
      });
    }

    return {
      corollasGeo: mergeGeometries(corollas),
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

    const corollaMat = new THREE.MeshPhysicalMaterial({
      map: textures.rhodoCorolla,
      bumpMap: textures.petalBump,
      bumpScale: 0.008,
      emissive: 0xfef08a,
      emissiveIntensity: 0.08,
      roughness: 0.42,
      clearcoat: 0.14,
      clearcoatRoughness: 0.55,
      sheen: 0.35,
      sheenColor: new THREE.Color(0xfffbeb),
      side: THREE.DoubleSide
    });
    corollaMat.userData.baseEmissive = corollaMat.emissiveIntensity;

    const budMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 0.08,
      roughness: 0.44,
      clearcoat: 0.16
    });
    budMat.userData.baseEmissive = budMat.emissiveIntensity;

    const stamenMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xca8a04,
      emissiveIntensity: 0.12,
      roughness: 0.46
    });
    const antherMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.16,
      roughness: 0.48
    });
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x2c643c, roughness: 0.62 });
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.rhodoLeaf,
      color: 0x3b7d50,
      roughness: 0.30,
      clearcoat: 0.34,
      clearcoatRoughness: 0.32,
      side: THREE.DoubleSide
    });

    group.add(new THREE.Mesh(shared.corollasGeo, corollaMat));
    group.add(new THREE.Mesh(shared.budsGeo, budMat));
    group.add(new THREE.Mesh(shared.stamensGeo, stamenMat));
    group.add(new THREE.Mesh(shared.anthersGeo, antherMat));
    group.add(new THREE.Mesh(shared.calyxesGeo, calyxMat));
    group.add(new THREE.Mesh(shared.leavesGeo, leafMat));

    const aura = createAuraSprite(textures.glow, 0xfef08a, 1.05, 0);
    aura.visible = false;
    aura.position.set(0, 0.14, 0);
    group.add(aura);

    group.userData.flowerInfo = {
      name: 'Yellow-Whitish Rhododendron',
      sparkleColor: 0xfef08a,
      aura: aura,
      materials: [corollaMat, budMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  };
})(window);
