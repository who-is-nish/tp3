/* ================================================================
   SHARED FLOWER GEOMETRY, MERGE & INTERACTION HELPERS
   - Pure Three.js r147 BufferGeometry merger to keep high botanical
     detail smooth and fast even with 34+ lush floral units
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createLeafGeometry(length, width, archFactor, curlEdge) {
    const segU = 8;
    const segV = 12;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;
    const arch = archFactor || 0.18;
    const edgeCurl = curlEdge || 0.0;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;
      const env = Math.sin(Math.pow(v, 0.72) * Math.PI);
      const x = u * width * 0.5 * env;
      const y = v * length;
      const midFold = Math.abs(u) * 0.10 * width * env;
      const marginDrop = Math.pow(Math.abs(u), 2.4) * edgeCurl * width * env;
      const z = -Math.pow(v, 1.75) * arch * length + midFold - marginDrop;
      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function mergeGeometries(entries) {
    const nonIndexed = [];
    let totalVerts = 0;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      let g = entry.geo ? entry.geo.clone() : entry.clone();
      if (entry.matrix) {
        g.applyMatrix4(entry.matrix);
      }
      if (g.index) {
        const converted = g.toNonIndexed();
        if (g.dispose) g.dispose();
        g = converted;
      }
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      totalVerts += g.attributes.position.count;
      nonIndexed.push(g);
    }

    const posArr = new Float32Array(totalVerts * 3);
    const normArr = new Float32Array(totalVerts * 3);
    const uvArr = new Float32Array(totalVerts * 2);

    let offset = 0;
    for (let i = 0; i < nonIndexed.length; i++) {
      const g = nonIndexed[i];
      const count = g.attributes.position.count;
      posArr.set(g.attributes.position.array, offset * 3);
      normArr.set(g.attributes.normal.array, offset * 3);
      if (g.attributes.uv) {
        uvArr.set(g.attributes.uv.array, offset * 2);
      }
      offset += count;
      if (g.dispose) g.dispose();
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    return merged;
  }

  function makeTransform(pos, rot, scale) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0, 'YXZ')
    );
    const vPos = new THREE.Vector3(pos ? pos[0] : 0, pos ? pos[1] : 0, pos ? pos[2] : 0);
    const vScale = Array.isArray(scale)
      ? new THREE.Vector3(scale[0], scale[1], scale[2])
      : new THREE.Vector3(scale || 1, scale || 1, scale || 1);
    m.compose(vPos, q, vScale);
    return m;
  }

  function createAuraSprite(texture, colorHex, size, opacity) {
    const mat = new THREE.SpriteMaterial({
      map: texture,
      color: colorHex,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    sprite.userData.baseOpacity = opacity;
    sprite.userData.baseScale = size;
    return sprite;
  }

  function tagFlowerDescendants(rootGroup) {
    rootGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData.flowerRoot = rootGroup;
      }
    });
  }

  BouquetApp.geoHelpers = {
    createLeafGeometry,
    mergeGeometries,
    makeTransform,
    createAuraSprite,
    tagFlowerDescendants
  };
})(window);
