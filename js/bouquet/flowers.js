/* ================================================================
   LUSH 360-DEGREE BOUQUET ASSEMBLY
   - 34 dense floral focal units across 5 tiered concentric rings:
     * 10 Spider Lily Umbels (5 Red, 5 Pinkish-White = 50 blooms)
     * 12 Multi-Stage Tulips (4 Pink, 4 Red, 4 Cream-Blush)
     * 12 Yellow-Whitish Rhododendron Trusses (96 bells + 24 buds)
   - Total: 158+ individual blossoms + 28 glossy collar leaves
     + midnight-plum silk wrap & champagne-gold satin ribbon bow
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function ringEntry(type, variant, radius, y, deg, scale, stage) {
    const rad = (deg * Math.PI) / 180;
    return {
      type: type,
      variant: variant,
      stage: stage || 'semi',
      pos: [Math.cos(rad) * radius, y, Math.sin(rad) * radius],
      scale: scale
    };
  }

  function makeEvenRing(items, radius, y, offsetDeg) {
    const step = 360 / items.length;
    return items.map((item, i) =>
      ringEntry(item[0], item[1], radius, y, offsetDeg + i * step, item[2], item[3])
    );
  }

  BouquetApp.createBouquetAssembly = function (textures) {
    const bouquetRoot = new THREE.Group();
    const { createLeafGeometry } = BouquetApp.geoHelpers;

    const spiderShared = BouquetApp.createSpiderLilySharedGeos();
    const tulipShared = BouquetApp.createTulipSharedGeos();
    const rhodoShared = BouquetApp.createRhodoSharedGeos();
    const collarLeafGeo = createLeafGeometry(0.64, 0.24, 0.18, 0.10);

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x163c29,
      roughness: 0.72,
      metalness: 0.04
    });

    const collarLeafMat = new THREE.MeshPhysicalMaterial({
      map: textures.rhodoLeaf,
      color: 0x3b7a57,
      roughness: 0.32,
      clearcoat: 0.28,
      side: THREE.DoubleSide
    });

    // Opulent, florist-packed 360° dome: 1 + 3 + 8 + 10 + 12 = 34 focal units
    const layout = [
      // --- CROWN CENTERPIECE ---
      { type: 'spider', variant: 'red', pos: [0, 1.72, 0], scale: 1.08, stage: 'semi' },

      // --- INNER HALO (3 blooms close around crown so zero bald gap) ---
      ...makeEvenRing([
        ['tulip',  'cream', 1.06, 'semi'],
        ['rhodo',  null,    0.96, 'semi'],
        ['tulip',  'pink',  1.06, 'bud']
      ], 0.36, 1.54, 0),

      // --- UPPER RING (8 blooms every 45°) ---
      ...makeEvenRing([
        ['spider', 'pinkWhite', 0.94],
        ['tulip',  'red',       1.04, 'open'],
        ['rhodo',  null,        0.98],
        ['spider', 'red',       0.92],
        ['tulip',  'cream',     1.02, 'semi'],
        ['rhodo',  null,        0.98],
        ['spider', 'pinkWhite', 0.94],
        ['tulip',  'pink',      1.04, 'open']
      ], 0.64, 1.32, 22),

      // --- MID RING (10 tightly interlocking blooms every 36°) ---
      ...makeEvenRing([
        ['rhodo',  null,        0.98],
        ['tulip',  'pink',      1.04, 'semi'],
        ['spider', 'red',       0.94],
        ['rhodo',  null,        0.98],
        ['tulip',  'red',       1.04, 'semi'],
        ['spider', 'pinkWhite', 0.94],
        ['rhodo',  null,        0.98],
        ['tulip',  'cream',     1.02, 'bud'],
        ['spider', 'red',       0.94],
        ['rhodo',  null,        0.98]
      ], 0.92, 0.96, 12),

      // --- LOWER OUTER SKIRT RING (12 overflowing blooms every 30°) ---
      ...makeEvenRing([
        ['tulip',  'red',       0.98, 'open'],
        ['rhodo',  null,        0.96],
        ['spider', 'pinkWhite', 0.90],
        ['tulip',  'pink',      0.98, 'open'],
        ['rhodo',  null,        0.96],
        ['tulip',  'cream',     0.98, 'semi'],
        ['spider', 'red',       0.90],
        ['rhodo',  null,        0.96],
        ['tulip',  'red',       0.98, 'bud'],
        ['rhodo',  null,        0.96],
        ['spider', 'pinkWhite', 0.90],
        ['rhodo',  null,        0.96]
      ], 1.08, 0.56, 0)
    ];

    const flowers = [];
    const stemsGroup = new THREE.Group();
    const bloomsGroup = new THREE.Group();

    const domeCenter = new THREE.Vector3(0, 0.28, 0);
    const gatheredCenter = new THREE.Vector3(0, -0.82, 0);
    const upVec = new THREE.Vector3(0, 1, 0);

    layout.forEach((item, idx) => {
      let flower;
      if (item.type === 'spider') {
        flower = BouquetApp.createSpiderLily(item.variant, textures, spiderShared);
      } else if (item.type === 'tulip') {
        flower = BouquetApp.createTulip(item.variant, textures, tulipShared, item.stage);
      } else {
        flower = BouquetApp.createRhododendronTruss(textures, rhodoShared);
      }

      const jx = Math.sin(idx * 2.7) * 0.028;
      const jy = Math.cos(idx * 3.1) * 0.024;
      const jz = Math.sin(idx * 4.3) * 0.028;
      const targetPos = new THREE.Vector3(item.pos[0] + jx, item.pos[1] + jy, item.pos[2] + jz);
      flower.position.copy(targetPos);

      const outwardDir = targetPos.clone().sub(domeCenter).normalize();
      flower.quaternion.setFromUnitVectors(upVec, outwardDir);
      flower.rotateY(idx * 1.15);
      flower.scale.setScalar(item.scale);

      flower.userData.targetPos = targetPos.clone();
      flower.userData.targetScale = item.scale;
      flower.userData.targetRot = flower.rotation.clone();
      flower.userData.bloomDelay = idx * 0.018;

      bloomsGroup.add(flower);
      flowers.push(flower);

      const bottomFlare = new THREE.Vector3(
        -targetPos.x * 0.22,
        -1.20 - (idx % 4) * 0.04,
        -targetPos.z * 0.22
      );
      const midPoint = new THREE.Vector3(
        targetPos.x * 0.48,
        targetPos.y * 0.22 - 0.12,
        targetPos.z * 0.48
      );
      const waistPoint = new THREE.Vector3(
        targetPos.x * 0.06 + gatheredCenter.x,
        gatheredCenter.y,
        targetPos.z * 0.06 + gatheredCenter.z
      );

      const curve = new THREE.CatmullRomCurve3([
        bottomFlare,
        waistPoint,
        midPoint,
        targetPos.clone().sub(outwardDir.clone().multiplyScalar(0.04))
      ]);
      const radius = item.type === 'tulip' ? 0.023 : 0.018;
      stemsGroup.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 12, radius, 6, false),
        stemMat
      ));
    });

    // Lush two-tier 360° glossy evergreen collar foliage (28 leaves)
    const collarLeaves = 28;
    for (let l = 0; l < collarLeaves; l++) {
      const angle = (l / collarLeaves) * Math.PI * 2;
      const tier = l % 2;
      const leafPivot = new THREE.Group();
      leafPivot.position.set(
        Math.cos(angle) * (0.48 + tier * 0.14),
        0.16 + tier * 0.20,
        Math.sin(angle) * (0.48 + tier * 0.14)
      );
      leafPivot.rotation.y = -angle + Math.PI / 2;

      const leaf = new THREE.Mesh(collarLeafGeo, collarLeafMat);
      leaf.rotation.x = -0.94 - (l % 3) * 0.10;
      leaf.scale.setScalar(0.98 + (l % 3) * 0.12);
      leafPivot.add(leaf);
      stemsGroup.add(leafPivot);
    }

    // Symmetrical midnight-plum sheer silk wrap collar
    const wrapMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c1228,
      emissive: 0x241028,
      emissiveIntensity: 0.16,
      roughness: 0.44,
      sheen: 0.60,
      sheenColor: new THREE.Color(0xfda4af),
      transparent: true,
      opacity: 0.80,
      side: THREE.DoubleSide
    });
    const wrapCone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.10, 0.19, 1.40, 36, 1, true),
      wrapMat
    );
    wrapCone.position.set(0, -0.14, 0);
    stemsGroup.add(wrapCone);

    // Warm champagne-gold satin ribbon band & bow
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      emissive: 0xa16207,
      emissiveIntensity: 0.16,
      roughness: 0.28,
      metalness: 0.24,
      sheen: 0.90,
      sheenColor: new THREE.Color(0xfffbeb)
    });
    const ribbonBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.032, 10, 28),
      ribbonMat
    );
    ribbonBand.rotation.x = Math.PI / 2;
    ribbonBand.position.set(0, -0.82, 0);
    stemsGroup.add(ribbonBand);

    for (const side of [-1, 1]) {
      const bowLoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.105, 0.022, 8, 18),
        ribbonMat
      );
      bowLoop.position.set(side * 0.125, -0.82, 0.22);
      bowLoop.rotation.set(0.25, side * 0.35, side * 0.4);
      bowLoop.scale.set(1.22, 0.72, 1);
      stemsGroup.add(bowLoop);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.03, -0.84, 0.21),
        new THREE.Vector3(side * 0.11, -1.06, 0.26),
        new THREE.Vector3(side * 0.16, -1.26, 0.22)
      ]);
      stemsGroup.add(new THREE.Mesh(
        new THREE.TubeGeometry(tailCurve, 8, 0.018, 5, false),
        ribbonMat
      ));
    }

    bouquetRoot.add(stemsGroup);
    bouquetRoot.add(bloomsGroup);

    return {
      root: bouquetRoot,
      bloomsGroup: bloomsGroup,
      stemsGroup: stemsGroup,
      flowers: flowers
    };
  };
})(window);
