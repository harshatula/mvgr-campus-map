# MVGR Campus Map

Interactive **MVGR College-only** campus navigator built for visitors, new students, and outsiders arriving on campus.

**Live demo:** https://harshatula.github.io/mvgr-campus-map/  
**Direct 3D Map:** https://harshatula.github.io/mvgr-campus-map/navigator3d.html  
**2D Map:** https://harshatula.github.io/mvgr-campus-map/navigator.html

## Features

- **MVGR-only Satellite spotlight** — dims surrounding areas while highlighting the verified OpenStreetMap MVGR campus boundary (`way/386588343`, plus Girls Hostel annex & Main Gate clearance) in full brightness, with a **Satellite / Map** toggle.
- **Realistic 3D campus (`navigator3d.html` + `mvgr_3d_layer.js`)** — MapLibre GL JS + a custom **Three.js** procedural layer (`MeshStandardMaterial` with `bumpMap` + `roughnessMap` depth mapping) built on **63 OpenStreetMap footprints & parts** (`mvgr_3d_buildings.geojson`). Matched to campus photos, videos, and 2026 aerial imagery: weathered cream/sandstone & brick-red facades, **open DE verandahs**, **Admin arched colonnade & 6 rounded terracotta domes**, **Central Library curved blue-glass atrium & dome**, **ribbed terracotta Canteen roof**, **taupe/maroon Girls Hostel**, **rooftop solar PV arrays** (CSE, IT, ECE, Mech, Library, Boys Hostel), **sloped corrugated skylight gable roofs** (Workshops/Labs/Chemistry Lab), rooftop stairheads, and **grounded blue entrance signboards**.
- **OSM-style zoom labels** — collision-decluttered multi-line halo labels with category colors (`Satellite` dark halo ↔ `Map` white halo auto-swap, italic green grounds/courts, amber amenities, blue hostels).
- **Live shrinking route & guidance** — real-time polyline snapping (`snapToRoute`) turns the walked path into a faint dashed trail behind the user while the bright sky-blue route shrinks toward the destination, with live remaining ETA/distance, off-route GPS rerouting (>35 m), arrival detection (<15 m), turn-by-turn **tap-to-fly** camera previews, and a **`Preview walk`** demo button.
- **Apple Maps-inspired Android UI** — pointer-captured bottom sheet (`half` / `full` / `closed`) with signed flick velocity & rubber-band damping, live rotating **North Compass**, haptic detents, lower-right thumb rail (`3D|2D`, `Satellite|Map`, Compass, `⌂`), top turn banner, and `44–50px` touch targets.
- **Indoor room & floor lookup** — searchable left-to-right floor strips:
  - **Data Engineering (DE):** Ground (`Newton Lab`, `DE-1`–`DE-4`, `Gauss Lab`), First (`Riemann Lab`, `DE-5`–`DE-8`, `Raman Lab`), Second (`Seminar Hall 2`, `DE-9`–`DE-14`, `Seminar Hall 1`). Supports queries like `de12`, `guass`, `rieman`, `sh1`.
  - **CSE:** `Codd Lab`, `Babbage Lab`, `Panini Lab`, `Turing Lab`, `Lee Lab (Right side)` *(exact floor assignments tentative pending confirmation)*.
- **Outdoor walking routes & guidance** — OSRM walking directions (`router.project-osrm.org`), estimated walk time and distance, "On your way" landmarks, browser `speechSynthesis` voice output with mute toggle, GPS throttling, and building photo/video previews.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Landing page |
| `navigator3d.html` | Main 3D WebGL navigator (MapLibre GL JS + Three.js) |
| `mvgr_3d_layer.js` | Procedural depth-mapped 3D buildings, solar roofs, domes & signboards |
| `navigator.html` | 2D Leaflet fallback navigator |
| `mvgr_3d_buildings.geojson` | Verified OpenStreetMap 3D footprints, heights/levels & colors |
| `*.jpg`, `*.mp4` | Campus building photos and videos |

## Known Limitations

- **6 missing building photos** (`eee.jpg`, `chemical.jpg`, `post.jpg` for Canara Bank, `bank.jpg` for ATM, `ground.jpg`, `gate.jpg`) currently fall back to placeholder cards.
- **External routing & tiles:** Walking directions use the public OSRM demo server and imagery uses Esri World Imagery / OpenStreetMap tiles (requires internet access).
- **Heights:** Uses OpenStreetMap `height` / `building:levels` where tagged; untagged buildings (`17`) and huts (`3`) use estimated uniform heights.
- **Event venues (`AADHRITA-2K26`):** Noted in earlier project documentation, not yet added to the map data.

## Run Locally

Serve this folder over HTTP (required for `mvgr_3d_buildings.geojson` and `.mp4` streaming):

```bash
npx serve .
```

Then open `http://localhost:3000/navigator3d.html`.
