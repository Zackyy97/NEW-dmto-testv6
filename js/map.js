/* =============================================================
   DMTO — Plan « Où nous trouver » (page Contact)
   L'aperçu (zone d'intervention 19 · 23 · 24 nord · 87) est dessiné
   dans la page : aucune donnée n'est chargée tant qu'on ne clique pas.
   Au clic : carte interactive MapLibre + OpenStreetMap (sans cookie ni clé).
   ============================================================= */
(() => {
    'use strict';
    const root = document.querySelector('[data-loc]');
    if (!root) return;

    const EN = (document.documentElement.lang || 'fr').toLowerCase().startsWith('en');
    const BASE = EN ? '../' : '';

    // Siège : 2 rue Antoine de Saint-Exupéry, 87350 Panazol
    const LOC = { lng: 1.3095117, lat: 45.8339494 };
    // Zone d'intervention : 19, 23, 87 en entier + nord de la Dordogne (arrondissement de Nontron)
    const ZONE = { url: BASE + 'assets/zone-intervention.geojson', bounds: [[0.335, 44.924], [2.611, 46.455]] };
    const MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/';
    const STYLE = 'https://tiles.openfreemap.org/styles/dark';
    const ZONE_GREEN = '#8FD18A';
    const FIBRE_BLUE = '#2BA8E0';
    // Couleurs du fond de carte, accordées au bleu nuit du site
    const C = { land: '#0F1B33', water: '#1B2D4F', green: '#13283A', building: '#16233F', road: '#22385C', major: '#1F6FB2', label: '#C9D7EA', halo: '#0B1529' };

    const NAMES_EN = { 'Haute-Vienne': 'Haute-Vienne', Creuse: 'Creuse', 'Corrèze': 'Corrèze', 'Dordogne nord': 'North Dordogne' };
    const tr = (s) => (EN ? NAMES_EN[s] || s : s);
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const btn = root.querySelector('[data-loc-show]');
    const box = root.querySelector('#loc-gl');
    const fail = root.querySelector('.loc__fail');
    let map = null;

    const loadCss = (href) => new Promise((ok, ko) => {
        const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, crossOrigin: 'anonymous' });
        l.onload = ok;
        l.onerror = ko;
        document.head.append(l);
    });
    const loadJs = (src) => new Promise((ok, ko) => {
        if (window.maplibregl) return ok();
        const s = Object.assign(document.createElement('script'), { src, crossOrigin: 'anonymous' });
        s.onload = ok;
        s.onerror = ko;
        document.head.append(s);
    });
    const webglOk = () => {
        try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
    };

    function brand(m) {
        const set = (id, prop, val) => { try { m.setPaintProperty(id, prop, val); } catch (e) { /* couche absente */ } };
        m.getStyle().layers.forEach((l) => {
            const id = l.id.toLowerCase();
            if (l.type === 'background') set(l.id, 'background-color', C.land);
            else if (l.type === 'fill' && /water/.test(id)) set(l.id, 'fill-color', C.water);
            else if (l.type === 'fill' && /park|wood|grass|landcover|landuse/.test(id)) set(l.id, 'fill-color', C.green);
            else if (l.type === 'fill' && /building/.test(id)) set(l.id, 'fill-color', C.building);
            else if (l.type === 'fill-extrusion') set(l.id, 'fill-extrusion-color', C.building);
            else if (l.type === 'line' && /waterway|river/.test(id)) set(l.id, 'line-color', C.water);
            else if (l.type === 'line' && /motorway|trunk|primary/.test(id)) set(l.id, 'line-color', C.major);
            else if (l.type === 'line' && /road|highway|street|secondary|tertiary|minor|service|track|path|bridge|tunnel/.test(id)) set(l.id, 'line-color', C.road);
            else if (l.type === 'symbol') {
                set(l.id, 'text-color', C.label);
                set(l.id, 'text-halo-color', C.halo);
            }
        });
    }

    function marker() {
        const el = document.createElement('div');
        el.className = 'loc-marker';
        el.append(root.querySelector('#loc-marker').content.cloneNode(true));
        el.setAttribute('aria-hidden', 'true');
        return el;
    }

    async function showZone(m) {
        let data;
        try { data = await (await fetch(ZONE.url)).json(); } catch (e) { return; }
        m.addSource('zone', { type: 'geojson', data });
        const inZone = ['!=', ['get', 'code'], '24-sud'];
        m.addLayer({ id: 'zone-fill', type: 'fill', source: 'zone', filter: inZone, paint: { 'fill-color': ZONE_GREEN, 'fill-opacity': 0.14 } });
        m.addLayer({ id: 'zone-line', type: 'line', source: 'zone', filter: ['all', inZone, ['!=', ['get', 'code'], '24']], paint: { 'line-color': ZONE_GREEN, 'line-width': 2 } });
        m.addLayer({ id: 'zone-line-24', type: 'line', source: 'zone', filter: ['==', ['get', 'code'], '24'], paint: { 'line-color': ZONE_GREEN, 'line-width': 2, 'line-dasharray': [3, 2] } });
        m.addLayer({ id: 'zone-rest', type: 'line', source: 'zone', filter: ['==', ['get', 'code'], '24-sud'], paint: { 'line-color': FIBRE_BLUE, 'line-width': 1, 'line-opacity': 0.6, 'line-dasharray': [2, 2] } });
        const small = box.clientWidth < 560; // petit écran : numéros seulement
        data.features.filter((f) => f.properties.lx).forEach((f) => {
            const el = document.createElement('div');
            el.className = 'loc-zone-label' + (small ? ' is-short' : '');
            const code = f.properties.code;
            el.textContent = small ? code + (code === '24' ? (EN ? ' north' : ' nord') : '') : tr(f.properties.nom) + ' (' + code + ')';
            el.setAttribute('aria-hidden', 'true');
            new window.maplibregl.Marker({ element: el }).setLngLat([f.properties.lx, f.properties.ly]).addTo(m);
        });
        m.fitBounds(ZONE.bounds, { padding: 32, duration: reduceMotion ? 0 : 900 });
    }

    function showFail() {
        btn.removeAttribute('aria-busy');
        btn.hidden = true;
        fail.hidden = false;
    }

    async function open() {
        if (map) return;
        if (!webglOk()) return showFail();
        btn.setAttribute('aria-busy', 'true');
        try {
            await Promise.all([loadCss(MAPLIBRE + 'maplibre-gl.css'), loadJs(MAPLIBRE + 'maplibre-gl.js')]);
        } catch (e) { return showFail(); }
        box.hidden = false;
        map = new window.maplibregl.Map({
            container: box,
            style: STYLE,
            bounds: ZONE.bounds,
            fitBoundsOptions: { padding: 32 },
            attributionControl: { compact: true },
            cooperativeGestures: true,
            locale: EN ? {} : {
                'CooperativeGesturesHandler.WindowsHelpText': 'Utilisez Ctrl + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MacHelpText': 'Utilisez ⌘ + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MobileHelpText': 'Utilisez deux doigts pour déplacer la carte',
                'NavigationControl.ZoomIn': 'Zoomer',
                'NavigationControl.ZoomOut': 'Dézoomer',
                'NavigationControl.ResetBearing': 'Réorienter vers le nord'
            }
        });
        map.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        new window.maplibregl.Marker({ element: marker(), anchor: 'top', offset: [0, -26] }).setLngLat([LOC.lng, LOC.lat]).addTo(map);
        map.once('style.load', () => brand(map));
        map.once('load', () => {
            root.classList.add('is-live');
            btn.removeAttribute('aria-busy');
            showZone(map);
            const c = box.querySelector('canvas');
            if (c) c.setAttribute('aria-label', EN ? 'Map of DMTO’s service area' : 'Carte de la zone d’intervention de DMTO');
        });
        map.on('error', (e) => {
            if (!root.classList.contains('is-live') && e && e.error && /style|Failed to fetch/i.test(String(e.error.message))) showFail();
        });
    }

    btn.addEventListener('click', open);
})();
