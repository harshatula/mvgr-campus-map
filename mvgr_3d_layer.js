/*
 * MVGR Campus Realistic 3D Architectural Layer (Three.js custom layer for MapLibre GL JS)
 * Upgraded with procedural depth/bump + roughness maps (MeshStandardMaterial),
 * 2026 Google Earth-verified rooftop solar PV arrays, pitched corrugated lab/workshop roofs,
 * sculpted terracotta domes & parapet cornices, and grounded entrance signboards.
 */
(function () {
  "use strict";

  const ORIGIN_LNGLAT = [83.40565, 18.06065];

  function lngLatToLocal(lng, lat, origin, meterScale) {
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    return {
      x: (mc.x - origin.x) / meterScale,
      y: -(mc.y - origin.y) / meterScale // +Y = North
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function cfgTex(canvas, isColor) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    if (isColor && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Paired diffuse + bump (depth) + roughness maps for crisp micro-relief under 3D sunlight
  // Bump: 255 = projecting rib/pilaster/chajja, 0 = deeply recessed window/verandah opening
  // Roughness: 255 = matte plaster (0.95), 40 = glossy glass/solar (0.16)
  function createFacadeMaterialSet(style) {
    const W = 256, H = 256;
    const cCol = makeCanvas(W, H), cBmp = makeCanvas(W, H), cRgh = makeCanvas(W, H);
    const col = cCol.getContext("2d");
    const bmp = cBmp.getContext("2d");
    const rgh = cRgh.getContext("2d");

    // Defaults: mid-height plaster depth, matte roughness
    bmp.fillStyle = "#b8b8b8";
    bmp.fillRect(0, 0, W, H);
    rgh.fillStyle = "#dfdfdf";
    rgh.fillRect(0, 0, W, H);

    if (style === "cse" || style === "it" || style === "ece_mech") {
      const wall = style === "cse" ? "#dfd0b8" : style === "it" ? "#e3d4bc" : "#dcc8b0";
      const red = style === "cse" ? "#8c3329" : style === "it" ? "#95382e" : "#89342a";
      col.fillStyle = wall;
      col.fillRect(0, 0, W, H);
      const floors = 3, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh;
        // Recessed brick-red spandrel band
        col.fillStyle = red; col.fillRect(0, y0 + fh * 0.62, W, fh * 0.30);
        bmp.fillStyle = "#888888"; bmp.fillRect(0, y0 + fh * 0.62, W, fh * 0.30);
        rgh.fillStyle = "#c8c8c8"; rgh.fillRect(0, y0 + fh * 0.62, W, fh * 0.30);
        // Floor slab edge shadow
        col.fillStyle = "rgba(40,25,18,0.28)"; col.fillRect(0, y0 + fh * 0.92, W, fh * 0.08);
        bmp.fillStyle = "#505050"; bmp.fillRect(0, y0 + fh * 0.92, W, fh * 0.08);

        for (let b = 0; b < 2; b++) {
          const bx = b * (W / 2) + 18, bw = W / 2 - 36;
          // Deeply recessed glass windows
          col.fillStyle = "#2b323b"; col.fillRect(bx, y0 + fh * 0.16, bw, fh * 0.44);
          const grad = col.createLinearGradient(0, y0 + fh * 0.16, 0, y0 + fh * 0.60);
          grad.addColorStop(0, "rgba(165,198,230,0.34)");
          grad.addColorStop(1, "rgba(15,20,28,0.12)");
          col.fillStyle = grad; col.fillRect(bx, y0 + fh * 0.16, bw, fh * 0.44);
          bmp.fillStyle = "#141414"; bmp.fillRect(bx, y0 + fh * 0.16, bw, fh * 0.44);
          rgh.fillStyle = "#2e2e2e"; rgh.fillRect(bx, y0 + fh * 0.16, bw, fh * 0.44); // glossy glass

          // Raised white mullions
          col.strokeStyle = "#ede4d5"; col.lineWidth = 3;
          col.strokeRect(bx, y0 + fh * 0.16, bw, fh * 0.44);
          col.beginPath();
          col.moveTo(bx + bw * 0.33, y0 + fh * 0.16); col.lineTo(bx + bw * 0.33, y0 + fh * 0.60);
          col.moveTo(bx + bw * 0.66, y0 + fh * 0.16); col.lineTo(bx + bw * 0.66, y0 + fh * 0.60);
          col.stroke();
          bmp.strokeStyle = "#969696"; bmp.lineWidth = 3; bmp.strokeRect(bx, y0 + fh * 0.16, bw, fh * 0.44);

          // Projecting concrete sunshade chajja (high bump!)
          col.fillStyle = "#f2e9da"; col.fillRect(bx - 5, y0 + fh * 0.10, bw + 10, 6);
          col.fillStyle = "rgba(35,20,14,0.38)"; col.fillRect(bx - 5, y0 + fh * 0.16, bw + 10, 4);
          bmp.fillStyle = "#ffffff"; bmp.fillRect(bx - 5, y0 + fh * 0.10, bw + 10, 7);
          bmp.fillStyle = "#202020"; bmp.fillRect(bx - 5, y0 + fh * 0.17, bw + 10, 4);

          // Projecting cream vertical pilaster ribs
          col.fillStyle = "#efe5d5"; col.fillRect(b * (W / 2), y0, 13, fh);
          bmp.fillStyle = "#f8f8f8"; bmp.fillRect(b * (W / 2), y0, 13, fh);
        }
      }
      col.fillStyle = red; col.fillRect(0, 0, W, 6);
      bmp.fillStyle = "#f0f0f0"; bmp.fillRect(0, 0, W, 6);
    } else if (style === "de") {
      // Data Engineering: deep open recessed verandahs + thin brick-red dado rails
      col.fillStyle = "#ebe2ce"; col.fillRect(0, 0, W, H);
      const floors = 3, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh;
        // Very deep recessed corridor opening
        col.fillStyle = "#242321"; col.fillRect(10, y0 + fh * 0.14, W - 20, fh * 0.46);
        col.fillStyle = "#4a463f"; col.fillRect(10, y0 + fh * 0.39, W - 20, fh * 0.21);
        bmp.fillStyle = "#080808"; bmp.fillRect(10, y0 + fh * 0.14, W - 20, fh * 0.46);
        rgh.fillStyle = "#f5f5f5"; rgh.fillRect(10, y0 + fh * 0.14, W - 20, fh * 0.46);
        // Projecting balcony parapet slab
        col.fillStyle = "#f1e9d8"; col.fillRect(0, y0 + fh * 0.56, W, fh * 0.38);
        bmp.fillStyle = "#efefef"; bmp.fillRect(0, y0 + fh * 0.56, W, fh * 0.38);
        col.fillStyle = "#8e392e";
        col.fillRect(0, y0 + fh * 0.56, W, 6);
        col.fillRect(0, y0 + fh * 0.90, W, 4);
        bmp.fillStyle = "#ffffff"; bmp.fillRect(0, y0 + fh * 0.56, W, 6);
        // Forward structural columns
        col.fillStyle = "#f0e9db";
        bmp.fillStyle = "#ffffff";
        [0, W / 2 - 7, W - 14].forEach(cx => {
          col.fillRect(cx, y0, 14, fh);
          bmp.fillRect(cx, y0, 14, fh);
        });
      }
    } else if (style === "civil") {
      col.fillStyle = "#ece3cf"; col.fillRect(0, 0, W, H);
      const floors = 3, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh;
        col.fillStyle = "rgba(70,55,40,0.14)"; col.fillRect(0, y0 + fh * 0.94, W, 4);
        for (let b = 0; b < 2; b++) {
          const bx = b * (W / 2) + 20, bw = W / 2 - 40;
          col.fillStyle = "#313942"; col.fillRect(bx, y0 + fh * 0.24, bw, fh * 0.44);
          bmp.fillStyle = "#181818"; bmp.fillRect(bx, y0 + fh * 0.24, bw, fh * 0.44);
          rgh.fillStyle = "#2b2b2b"; rgh.fillRect(bx, y0 + fh * 0.24, bw, fh * 0.44);
          col.strokeStyle = "#f3ede0"; col.lineWidth = 3; col.strokeRect(bx, y0 + fh * 0.24, bw, fh * 0.44);
          col.beginPath(); col.moveTo(bx + bw / 2, y0 + fh * 0.24); col.lineTo(bx + bw / 2, y0 + fh * 0.68); col.stroke();
          // Projecting terracotta window hoods
          col.fillStyle = "#b04538"; col.fillRect(bx - 6, y0 + fh * 0.18, bw + 12, 7);
          bmp.fillStyle = "#ffffff"; bmp.fillRect(bx - 6, y0 + fh * 0.18, bw + 12, 7);
        }
      }
    } else if (style === "admin") {
      col.fillStyle = "#eadec5"; col.fillRect(0, 0, W, H);
      const floors = 2, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh, aw = W / 3;
        for (let i = 0; i < 3; i++) {
          const cx = i * aw + aw / 2;
          col.fillStyle = "#2d231c";
          bmp.fillStyle = "#0a0a0a";
          [col, bmp].forEach(ctx => {
            ctx.beginPath();
            ctx.arc(cx, y0 + fh * 0.38, aw * 0.33, Math.PI, 0);
            ctx.lineTo(cx + aw * 0.33, y0 + fh * 0.72);
            ctx.lineTo(cx - aw * 0.33, y0 + fh * 0.72);
            ctx.closePath();
            ctx.fill();
          });
        }
        // Projecting balustrade + colonnettes
        col.fillStyle = "#983e32"; col.fillRect(0, y0 + fh * 0.72, W, fh * 0.14);
        col.fillStyle = "#f2eadb"; col.fillRect(0, y0 + fh * 0.86, W, fh * 0.14);
        bmp.fillStyle = "#e6e6e6"; bmp.fillRect(0, y0 + fh * 0.72, W, fh * 0.28);
        col.fillStyle = "#f0e6d5";
        bmp.fillStyle = "#ffffff";
        for (let x = 8; x < W; x += 14) {
          col.fillRect(x, y0 + fh * 0.74, 4, fh * 0.10);
          bmp.fillRect(x, y0 + fh * 0.74, 4, fh * 0.10);
        }
      }
    } else if (style === "library") {
      col.fillStyle = "#eee7dc"; col.fillRect(0, 0, W, H);
      const grad = col.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#1f3e66"); grad.addColorStop(0.5, "#152842"); grad.addColorStop(1, "#262524");
      col.fillStyle = grad; col.fillRect(0, 26, W, H - 46);
      bmp.fillStyle = "#181818"; bmp.fillRect(0, 26, W, H - 46);
      rgh.fillStyle = "#222222"; rgh.fillRect(0, 26, W, H - 46); // sleek reflective atrium glass

      col.fillStyle = "#ece4d7"; bmp.fillStyle = "#dcdcdc"; rgh.fillStyle = "#dadada";
      [0, H * 0.36, H * 0.68, H - 20].forEach((yy, i) => {
        const hh = i === 0 ? 28 : i === 3 ? 20 : 12;
        col.fillRect(0, yy, W, hh); bmp.fillRect(0, yy, W, hh); rgh.fillRect(0, yy, W, hh);
      });
      for (let i = 0; i < 4; i++) {
        const cx = i * (W / 4);
        col.fillStyle = "#f5efe5"; col.fillRect(cx, 0, 15, H);
        bmp.fillStyle = "#ffffff"; bmp.fillRect(cx, 0, 15, H);
        rgh.fillStyle = "#d8d8d8"; rgh.fillRect(cx, 0, 15, H);
      }
      col.fillStyle = "#a24236"; col.fillRect(0, 0, W, 8);
    } else if (style === "girls_hostel") {
      col.fillStyle = "#c9c0b5"; col.fillRect(0, 0, W, H);
      const floors = 4, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh;
        col.fillStyle = "#6c2725";
        col.fillRect(0, y0, W, 7); col.fillRect(0, y0 + fh * 0.88, W, 5);
        bmp.fillStyle = "#f2f2f2";
        bmp.fillRect(0, y0, W, 7); bmp.fillRect(0, y0 + fh * 0.88, W, 5);
        for (let b = 0; b < 4; b++) {
          const wx = b * (W / 4) + 18;
          col.fillStyle = "#262b32"; bmp.fillStyle = "#121212"; rgh.fillStyle = "#2a2a2a";
          [wx, wx + 16].forEach(xx => {
            col.fillRect(xx, y0 + 13, 12, fh * 0.62);
            bmp.fillRect(xx, y0 + 13, 12, fh * 0.62);
            rgh.fillRect(xx, y0 + 13, 12, fh * 0.62);
            col.strokeStyle = "#f0ebe3"; col.lineWidth = 2; col.strokeRect(xx, y0 + 13, 12, fh * 0.62);
          });
        }
      }
    } else if (style === "boys_hostel") {
      col.fillStyle = "#e3d6c1"; col.fillRect(0, 0, W, H);
      const floors = 3, fh = H / floors;
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh;
        col.fillStyle = "#8a372e"; col.fillRect(0, y0 + fh * 0.80, W, 6);
        bmp.fillStyle = "#e8e8e8"; bmp.fillRect(0, y0 + fh * 0.80, W, 6);
        for (let b = 0; b < 3; b++) {
          const wx = b * (W / 3) + 18;
          col.fillStyle = "#30363e"; col.fillRect(wx, y0 + 16, W / 3 - 36, fh * 0.46);
          bmp.fillStyle = "#181818"; bmp.fillRect(wx, y0 + 16, W / 3 - 36, fh * 0.46);
          rgh.fillStyle = "#303030"; rgh.fillRect(wx, y0 + 16, W / 3 - 36, fh * 0.46);
          col.strokeStyle = "#f3ecdf"; col.lineWidth = 2.5; col.strokeRect(wx, y0 + 16, W / 3 - 36, fh * 0.46);
        }
      }
    } else if (style === "canteen") {
      col.fillStyle = "#eadcc2"; col.fillRect(0, 0, W, H);
      col.fillStyle = "#2b2621"; bmp.fillStyle = "#151515"; rgh.fillStyle = "#303030";
      [[18, W * 0.36], [W * 0.52, W * 0.36]].forEach(([x, w]) => {
        col.fillRect(x, H * 0.25, w, H * 0.58);
        bmp.fillRect(x, H * 0.25, w, H * 0.58);
        rgh.fillRect(x, H * 0.25, w, H * 0.58);
      });
      col.fillStyle = "#8f3a2f";
      col.fillRect(0, 0, W, 22); col.fillRect(0, H - 18, W, 18);
      bmp.fillStyle = "#f0f0f0"; bmp.fillRect(0, 0, W, 22);
    } else if (style === "workshop") {
      // Google Earth Street View: cream pilasters + terracotta-red upper eave band below sloped corrugated roof!
      col.fillStyle = "#e8dfd0"; col.fillRect(0, 0, W, H);
      col.fillStyle = "#9c4034"; col.fillRect(0, 0, W, 38);
      bmp.fillStyle = "#e6e6e6"; bmp.fillRect(0, 0, W, 38);
      for (let b = 0; b < 3; b++) {
        const bx = b * (W / 3) + 14, bw = W / 3 - 28;
        col.fillStyle = "#343a42"; col.fillRect(bx, 68, bw, 76);
        bmp.fillStyle = "#1a1a1a"; bmp.fillRect(bx, 68, bw, 76);
        rgh.fillStyle = "#333333"; rgh.fillRect(bx, 68, bw, 76);
        col.fillStyle = "#f2eadc"; col.fillRect(b * (W / 3), 38, 12, H - 38);
        bmp.fillStyle = "#ffffff"; bmp.fillRect(b * (W / 3), 38, 12, H - 38);
      }
    } else {
      col.fillStyle = "#cfc7bb"; col.fillRect(0, 0, W, H);
      for (let x = 22; x < W - 20; x += 58) {
        [[60, 48], [155, 48]].forEach(([y, h]) => {
          col.fillStyle = "#3d444d"; col.fillRect(x, y, 34, h);
          bmp.fillStyle = "#1e1e1e"; bmp.fillRect(x, y, 34, h);
          rgh.fillStyle = "#353535"; rgh.fillRect(x, y, 34, h);
        });
      }
      col.fillStyle = "rgba(0,0,0,0.12)"; col.fillRect(0, 0, W, 10); col.fillRect(0, 128, W, 6);
    }

    return new THREE.MeshStandardMaterial({
      map: cfgTex(cCol, true),
      bumpMap: cfgTex(cBmp, false),
      bumpScale: 0.55,
      roughnessMap: cfgTex(cRgh, false),
      roughness: 0.9,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
  }

  // Ribbed terracotta clay tile roof material with strong bump depth
  function createTileRoofMaterial(hexBase) {
    const cCol = makeCanvas(256, 256), cBmp = makeCanvas(256, 256);
    const col = cCol.getContext("2d"), bmp = cBmp.getContext("2d");
    col.fillStyle = hexBase || "#953c31"; col.fillRect(0, 0, 256, 256);
    bmp.fillStyle = "#888888"; bmp.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      col.fillStyle = "rgba(0,0,0,0.22)"; col.fillRect(x, 0, 4, 256);
      col.fillStyle = "rgba(255,215,190,0.12)"; col.fillRect(x + 5, 0, 4, 256);
      bmp.fillStyle = "#202020"; bmp.fillRect(x, 0, 4, 256);
      bmp.fillStyle = "#f2f2f2"; bmp.fillRect(x + 5, 0, 7, 256);
    }
    for (let y = 0; y < 256; y += 22) {
      col.fillStyle = "rgba(0,0,0,0.14)"; col.fillRect(0, y, 256, 3);
      bmp.fillStyle = "#353535"; bmp.fillRect(0, y, 256, 3);
    }
    return new THREE.MeshStandardMaterial({
      map: cfgTex(cCol, true),
      bumpMap: cfgTex(cBmp, false),
      bumpScale: 0.75,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
  }

  // Corrugated off-white workshop roof with translucent skylight strips (2026 Google Earth view!)
  function createCorrugatedRoofMaterial() {
    const cCol = makeCanvas(256, 256), cBmp = makeCanvas(256, 256), cRgh = makeCanvas(256, 256);
    const col = cCol.getContext("2d"), bmp = cBmp.getContext("2d"), rgh = cRgh.getContext("2d");
    col.fillStyle = "#d9d4cb"; col.fillRect(0, 0, 256, 256);
    bmp.fillStyle = "#909090"; bmp.fillRect(0, 0, 256, 256);
    rgh.fillStyle = "#b0b0b0"; rgh.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 12) {
      col.fillStyle = "rgba(0,0,0,0.08)"; col.fillRect(x, 0, 3, 256);
      bmp.fillStyle = "#383838"; bmp.fillRect(x, 0, 3, 256);
      bmp.fillStyle = "#efefef"; bmp.fillRect(x + 4, 0, 5, 256);
    }
    // Translucent skylight bands
    [64, 176].forEach(sy => {
      col.fillStyle = "#a8c0d4"; col.fillRect(0, sy, 256, 18);
      rgh.fillStyle = "#323232"; rgh.fillRect(0, sy, 256, 18);
    });
    return new THREE.MeshStandardMaterial({
      map: cfgTex(cCol, true),
      bumpMap: cfgTex(cBmp, false),
      bumpScale: 0.45,
      roughnessMap: cfgTex(cRgh, false),
      roughness: 0.85,
      metalness: 0.12,
      side: THREE.DoubleSide
    });
  }

  // 2026 Google Earth-verified rooftop dark blue-black Solar PV panel array texture!
  function createSolarRoofMaterial() {
    const cCol = makeCanvas(256, 256), cBmp = makeCanvas(256, 256), cRgh = makeCanvas(256, 256);
    const col = cCol.getContext("2d"), bmp = cBmp.getContext("2d"), rgh = cRgh.getContext("2d");
    // Weathered concrete terrace margin base
    col.fillStyle = "#9c9489"; col.fillRect(0, 0, 256, 256);
    bmp.fillStyle = "#707070"; bmp.fillRect(0, 0, 256, 256);
    rgh.fillStyle = "#e8e8e8"; rgh.fillRect(0, 0, 256, 256);

    // Rows of angled dark silicon solar arrays with crisp silver frame grids
    for (let r = 0; r < 4; r++) {
      const y = 12 + r * 62;
      col.fillStyle = "#16243b"; col.fillRect(10, y, 236, 46);
      bmp.fillStyle = "#eaeaea"; bmp.fillRect(10, y, 236, 46);
      rgh.fillStyle = "#2b2b2b"; rgh.fillRect(10, y, 236, 46); // crisp glass reflection!
      col.strokeStyle = "#b8c7d9"; col.lineWidth = 2;
      for (let c = 0; c <= 8; c++) {
        const x = 10 + c * (236 / 8);
        col.beginPath(); col.moveTo(x, y); col.lineTo(x, y + 46); col.stroke();
      }
      col.beginPath(); col.moveTo(10, y + 23); col.lineTo(246, y + 23); col.stroke();
      // Subtle cast shadow strip behind each tilted solar row
      col.fillStyle = "rgba(0,0,0,0.32)"; col.fillRect(10, y + 46, 236, 6);
    }
    return new THREE.MeshStandardMaterial({
      map: cfgTex(cCol, true),
      bumpMap: cfgTex(cBmp, false),
      bumpScale: 0.4,
      roughnessMap: cfgTex(cRgh, false),
      roughness: 0.65,
      metalness: 0.25,
      side: THREE.DoubleSide
    });
  }

  function createFlatRoofMaterial(hexBase) {
    const cCol = makeCanvas(128, 128), cBmp = makeCanvas(128, 128);
    const col = cCol.getContext("2d"), bmp = cBmp.getContext("2d");
    col.fillStyle = hexBase || "#a39a8e"; col.fillRect(0, 0, 128, 128);
    bmp.fillStyle = "#909090"; bmp.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 32) {
      col.strokeStyle = "rgba(0,0,0,0.12)"; col.beginPath(); col.moveTo(i, 0); col.lineTo(i, 128); col.stroke();
      col.beginPath(); col.moveTo(0, i); col.lineTo(128, i); col.stroke();
      bmp.strokeStyle = "#505050"; bmp.beginPath(); bmp.moveTo(i, 0); bmp.lineTo(i, 128); bmp.stroke();
    }
    return new THREE.MeshStandardMaterial({
      map: cfgTex(cCol, true),
      bumpMap: cfgTex(cBmp, false),
      bumpScale: 0.25,
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
  }

  function createSignTexture(line1, line2) {
    const c = makeCanvas(512, 96);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (line2) {
      ctx.font = "700 22px Inter, sans-serif"; ctx.fillText(line1, 256, 30);
      ctx.font = "800 32px Inter, sans-serif"; ctx.fillText(line2, 256, 65);
    } else {
      ctx.font = "800 38px Inter, sans-serif"; ctx.fillText(line1, 256, 50);
    }
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function classifyStyle(name, height) {
    const n = (name || "").toLowerCase();
    if (n.includes("data engineering")) return "de";
    if (n.includes("computer science")) return "cse";
    if (n.includes("department of it")) return "it";
    if (n.includes("civil")) return "civil";
    if (n.includes("ece") || n.includes("mechanical engineering")) return "ece_mech";
    if (n.includes("admin office")) return "admin";
    if (n.includes("central library")) return "library";
    if (n.includes("girls hostel") || n.includes("girls  hostel")) return "girls_hostel";
    if (n.includes("boys hostel") || n === "a block" || n === "b block" || n === "c block") return "boys_hostel";
    if (n.includes("canteen")) return "canteen";
    if (n.includes("workshop") || n.includes("laboratory") || n.includes("chemistry lab")) return "workshop";
    if (n.includes("english")) return "ece_mech";
    return (!n && height <= 3.6) ? "hut" : "generic";
  }

  function buildTexturedWalls(ringsLocal, height, bayWidthMeters) {
    const positions = [], uvs = [], indices = [];
    let vBase = 0;
    ringsLocal.forEach(ring => {
      for (let i = 0; i < ring.length - 1; i++) {
        const a = ring[i], b = ring[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        if (segLen < 0.05) continue;
        const uRepeat = Math.max(1, Math.round(segLen / bayWidthMeters));
        positions.push(a.x, a.y, 0, b.x, b.y, 0, b.x, b.y, height, a.x, a.y, height);
        uvs.push(0, 0, uRepeat, 0, uRepeat, 1, 0, 1);
        indices.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
        vBase += 4;
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildRoofMesh(outerLocal, holesLocal, height, mat, uvScale) {
    if (outerLocal.length < 4) return null;
    const shape = new THREE.Shape(outerLocal.slice(0, -1).map(p => new THREE.Vector2(p.x, p.y)));
    holesLocal.forEach(hr => {
      if (hr.length >= 4) shape.holes.push(new THREE.Path(hr.slice(0, -1).map(p => new THREE.Vector2(p.x, p.y))));
    });
    const geo = new THREE.ShapeGeometry(shape);
    // Normalize roof UVs in world meters so solar panels & concrete grids never stretch!
    const s = uvScale || 24;
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / s, pos.getY(i) / s);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = height;
    return mesh;
  }

  function buildParapetBand(ringsLocal, baseZ, bandH, mat) {
    const mesh = new THREE.Mesh(buildTexturedWalls(ringsLocal, bandH, 8), mat);
    mesh.position.z = baseZ;
    return mesh;
  }

  // Oriented sloped corrugated gable roof cap for Workshops & Labs (matches Google Earth 2026!)
  function addPitchedWorkshopRoof(group, outerLocal, baseZ, ridgeAddH, mat) {
    // Find oriented bounding box axis from longest edge
    let maxLen = 0, ax = 1, ay = 0;
    for (let i = 0; i < outerLocal.length - 1; i++) {
      const dx = outerLocal[i + 1].x - outerLocal[i].x;
      const dy = outerLocal[i + 1].y - outerLocal[i].y;
      const len = Math.hypot(dx, dy);
      if (len > maxLen) { maxLen = len; ax = dx / len; ay = dy / len; }
    }
    const bx = -ay, by = ax;
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    outerLocal.forEach(p => {
      const u = p.x * ax + p.y * ay;
      const v = p.x * bx + p.y * by;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    });
    // Build exact gable roof directly in local (x, y, z) space (zero Euler rotation ambiguity!)
    const u0 = minU - 0.35, u1 = maxU + 0.35;
    const v0 = minV - 0.35, v1 = maxV + 0.35;
    const vm = (v0 + v1) / 2;
    const pt = (u, v, z) => [u * ax + v * bx, u * ay + v * by, z];
    const zE = baseZ, zR = baseZ + ridgeAddH;

    const p00 = pt(u0, v0, zE), p10 = pt(u1, v0, zE);
    const p01 = pt(u0, v1, zE), p11 = pt(u1, v1, zE);
    const r0 = pt(u0, vm, zR), r1 = pt(u1, vm, zR);

    const lenU = u1 - u0, slopeW = Math.hypot((v1 - v0) / 2, ridgeAddH);
    const uRep = Math.max(1, lenU / 12), vRep = Math.max(1, slopeW / 8);

    const positions = [
      // Left roof slope
      ...p00, ...p10, ...r1,  ...p00, ...r1, ...r0,
      // Right roof slope
      ...r0, ...r1, ...p11,   ...r0, ...p11, ...p01,
      // Two gable end triangles
      ...p00, ...r0, ...p01,
      ...p10, ...p11, ...r1
    ];
    const uvs = [
      0, 0, uRep, 0, uRep, vRep,  0, 0, uRep, vRep, 0, vRep,
      0, vRep, uRep, vRep, uRep, 0,  0, vRep, uRep, 0, 0, 0,
      0, 0, 0.5, 0.3, 1, 0,
      0, 0, 1, 0, 0.5, 0.3
    ];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(geo, mat));
  }

  function addHeritageDome(group, x, y, baseZ, radius, heightScale, domeMat, collarMat) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.98, radius * 0.55, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(x, y, baseZ + radius * 0.27);
    group.add(collar);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.rotation.x = Math.PI / 2;
    dome.scale.set(1, heightScale, 1);
    dome.position.set(x, y, baseZ + radius * 0.52);
    group.add(dome);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.32, radius * 0.48, 12), collarMat);
    spire.rotation.x = Math.PI / 2;
    spire.position.set(x, y, baseZ + radius * (0.52 + heightScale) + radius * 0.2);
    group.add(spire);
  }

  window.createMVGRReal3DLayer = function createMVGRReal3DLayer(geojsonUrl) {
    let scene, camera, renderer, mapRef, rootGroup;
    const origin = maplibregl.MercatorCoordinate.fromLngLat(ORIGIN_LNGLAT, 0);
    const meterScale = origin.meterInMercatorCoordinateUnits();

    return {
      id: "mvgr-real-3d",
      type: "custom",
      renderingMode: "3d",

      onAdd(map, gl) {
        mapRef = map;
        camera = new THREE.Camera();
        scene = new THREE.Scene();

        // Calibrated daylight lighting so bump maps & solar glass pop sharply
        const hemi = new THREE.HemisphereLight(0xfff6e5, 0x353c34, 0.85);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff2d2, 1.2);
        sun.position.set(160, -120, 230);
        scene.add(sun);
        const fill = new THREE.DirectionalLight(0xc2dcff, 0.42);
        fill.position.set(-140, 150, 100);
        scene.add(fill);

        rootGroup = new THREE.Group();
        scene.add(rootGroup);

        renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
        renderer.autoClear = false;
        if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

        const wallMats = {};
        ["cse", "it", "de", "civil", "ece_mech", "admin", "library", "girls_hostel", "boys_hostel", "canteen", "workshop", "generic"].forEach(s => {
          wallMats[s] = createFacadeMaterialSet(s);
        });

        const hutMat = new THREE.MeshStandardMaterial({ color: 0xa1876a, roughness: 0.95, side: THREE.DoubleSide });
        const roofClayMat = createTileRoofMaterial("#953b30");
        const workshopRoofMat = createCorrugatedRoofMaterial();
        const solarRoofMat = createSolarRoofMaterial();
        const domeRedMat = new THREE.MeshStandardMaterial({ color: 0xa44135, roughness: 0.65, metalness: 0.08, side: THREE.DoubleSide });
        const maroonTrimMat = new THREE.MeshStandardMaterial({ color: 0x6b2826, roughness: 0.82, side: THREE.DoubleSide });
        const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf1e9db, roughness: 0.86, side: THREE.DoubleSide });
        const flatRoofMat = createFlatRoofMaterial("#a8a095");
        const flatRoofDarkMat = createFlatRoofMaterial("#736d64");
        const courtyardSlabMat = new THREE.MeshStandardMaterial({ color: 0xcbc2b4, roughness: 0.95, side: THREE.DoubleSide });

        // Blocks confirmed to have dark solar PV arrays in the Nov 2026 Google Earth aerial view
        const solarStyles = new Set(["cse", "it", "ece_mech", "library", "boys_hostel"]);

        fetch(geojsonUrl)
          .then(r => r.json())
          .then(fc => {
            fc.features.forEach(f => {
              const p = f.properties;
              if (p.kind === "part") return;

              const rings = f.geometry.coordinates.map(ring =>
                ring.map(([lng, lat]) => lngLatToLocal(lng, lat, origin, meterScale))
              );
              const outer = rings[0];
              const holes = rings.slice(1);
              const h = p.height || 6.5;
              const style = classifyStyle(p.name, h);

              // Depth-mapped walls
              const bayWidth = style === "library" ? 10 : style === "admin" ? 9 : style === "de" ? 10.5 : 8.5;
              const wMat = style === "hut" ? hutMat : (wallMats[style] || wallMats.generic);
              rootGroup.add(new THREE.Mesh(buildTexturedWalls(rings, h, bayWidth), wMat));

              // Roof surface matched to 2026 Google Earth imagery
              if (style === "workshop") {
                addPitchedWorkshopRoof(rootGroup, outer, h, 2.2, workshopRoofMat);
              } else if (solarStyles.has(style)) {
                const roof = buildRoofMesh(outer, holes, h, solarRoofMat, 18);
                if (roof) rootGroup.add(roof);
              } else if (style === "admin") {
                const roof = buildRoofMesh(outer, holes, h, flatRoofDarkMat, 18);
                if (roof) rootGroup.add(roof);
              } else if (style === "girls_hostel") {
                const roof = buildRoofMesh(outer, holes, h, flatRoofDarkMat, 20);
                if (roof) rootGroup.add(roof);
              } else {
                const roof = buildRoofMesh(outer, holes, h, flatRoofMat, 20);
                if (roof) rootGroup.add(roof);
              }

              // Crisp parapet coping & trim
              const isHeritage = ["cse", "it", "de", "civil", "ece_mech", "admin", "library", "boys_hostel"].includes(style);
              if (isHeritage) {
                rootGroup.add(buildParapetBand(rings, h, 0.38, ivoryMat));
                rootGroup.add(buildParapetBand(rings, h + 0.38, 0.58, roofClayMat));
              } else if (style === "girls_hostel") {
                rootGroup.add(buildParapetBand(rings, h, 0.9, maroonTrimMat));
                const overhang = buildRoofMesh(outer, holes, h + 0.9, maroonTrimMat, 20);
                if (overhang) rootGroup.add(overhang);
              } else if (style === "canteen") {
                const tileCap = buildRoofMesh(outer, holes, h + 0.12, roofClayMat, 12);
                if (tileCap) rootGroup.add(tileCap);
                rootGroup.add(buildParapetBand(rings, h, 0.65, roofClayMat));
              }

              // Rooftop stairhead / overrun room box placed solidly inside wing slab (zero overhang!)
              if (["cse", "it", "ece_mech", "de"].includes(style)) {
                const n = outer.length - 1;
                let cx = 0, cy = 0;
                for (let i = 0; i < n; i++) { cx += outer[i].x; cy += outer[i].y; }
                cx /= n; cy /= n;
                const a = outer[0], b = outer[1 % n];
                const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                const dx = cx - mx, dy = cy - my;
                const dLen = Math.hypot(dx, dy) || 1;
                const inset = 4.2; // solid center of wing slab
                const stair = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.8, 2.2), ivoryMat);
                stair.position.set(mx + (dx / dLen) * inset, my + (dy / dLen) * inset, h + 1.1);
                rootGroup.add(stair);
              }

              // Ground plinth contact base
              rootGroup.add(buildParapetBand(rings, 0, 0.45, courtyardSlabMat));
            });

            // 1) Administrative Block: 6 sculpted terracotta domes + pitched entrance portico
            [
              [83.405591, 18.059994, 1.9],
              [83.405431, 18.060033, 1.9],
              [83.405692, 18.060395, 1.9],
              [83.405535, 18.060436, 1.9]
            ].forEach(([lng, lat, r]) => {
              const pt = lngLatToLocal(lng, lat, origin, meterScale);
              addHeritageDome(rootGroup, pt.x, pt.y, 8.2, r, 0.85, domeRedMat, ivoryMat);
            });
            [[83.405569, 18.060286], [83.405542, 18.060186]].forEach(([lng, lat]) => {
              const pt = lngLatToLocal(lng, lat, origin, meterScale);
              addHeritageDome(rootGroup, pt.x, pt.y, 8.8, 2.35, 0.9, domeRedMat, ivoryMat);
            });
            const adminPortico = lngLatToLocal(83.405705, 18.06021, origin, meterScale);
            const porticoBase = new THREE.Mesh(new THREE.BoxGeometry(5.5, 9.5, 6.2), ivoryMat);
            porticoBase.position.set(adminPortico.x, adminPortico.y, 3.1);
            porticoBase.rotation.z = -0.34;
            rootGroup.add(porticoBase);
            const porticoRoof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.6, 4), roofClayMat);
            porticoRoof.rotation.set(Math.PI / 2, Math.PI / 4 - 0.34, 0);
            porticoRoof.position.set(adminPortico.x, adminPortico.y, 7.5);
            rootGroup.add(porticoRoof);

            // 2) Central Library dome
            const libPt = lngLatToLocal(83.406142, 18.061412, origin, meterScale);
            addHeritageDome(rootGroup, libPt.x, libPt.y, 11.2, 4.9, 0.68, domeRedMat, ivoryMat);

            // 3) Canteen central raised terracotta pyramid roof
            const cantPt = lngLatToLocal(83.404905, 18.061743, origin, meterScale);
            const cantTower = new THREE.Mesh(new THREE.BoxGeometry(8.2, 8.2, 2.4), ivoryMat);
            cantTower.position.set(cantPt.x, cantPt.y, 4.8);
            rootGroup.add(cantTower);
            const cantRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.2, 4), roofClayMat);
            cantRoof.rotation.set(Math.PI / 2, Math.PI / 4, 0);
            cantRoof.position.set(cantPt.x, cantPt.y, 7.5);
            rootGroup.add(cantRoof);

            // 4) Grounded royal-blue entrance signboards with twin cream portico pillars
            [
              { lng: 83.405205, lat: 18.059699, z: 4.5, rotZ: -0.32, w: 9.5, h: 1.85, l1: "DEPARTMENT OF", l2: "CSE" },
              { lng: 83.405570, lat: 18.060773, z: 4.5, rotZ: -0.32, w: 9.5, h: 1.85, l1: "DEPARTMENT OF", l2: "IT" },
              { lng: 83.404035, lat: 18.062202, z: 4.6, rotZ: -0.25, w: 11, h: 1.9, l1: "DATA ENGINEERING", l2: "" }
            ].forEach(s => {
              const pt = lngLatToLocal(s.lng, s.lat, origin, meterScale);
              const group = new THREE.Group();
              group.position.set(pt.x, pt.y, 0);
              group.rotation.z = s.rotZ;
              const board = new THREE.Mesh(
                new THREE.PlaneGeometry(s.w, s.h),
                new THREE.MeshBasicMaterial({ map: createSignTexture(s.l1, s.l2), side: THREE.DoubleSide })
              );
              board.position.set(0, 0, s.z);
              board.rotation.x = Math.PI / 2;
              group.add(board);
              const pillarH = s.z - s.h / 2;
              const pillarGeo = new THREE.CylinderGeometry(0.28, 0.34, pillarH, 10);
              [-s.w * 0.42, s.w * 0.42].forEach(ox => {
                const col = new THREE.Mesh(pillarGeo, ivoryMat);
                col.rotation.x = Math.PI / 2;
                col.position.set(ox, 0, pillarH / 2);
                group.add(col);
              });
              rootGroup.add(group);
            });

            mapRef.triggerRepaint();
          })
          .catch(() => {});
      },

      render(gl, matrix) {
        if (!renderer || !scene || !camera) return;
        const m = new THREE.Matrix4().fromArray(matrix);
        const l = new THREE.Matrix4()
          .makeTranslation(origin.x, origin.y, origin.z)
          .scale(new THREE.Vector3(meterScale, -meterScale, meterScale));
        camera.projectionMatrix = m.multiply(l);
        renderer.resetState();
        renderer.render(scene, camera);
      }
    };
  };
})();
