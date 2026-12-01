#!/usr/bin/env node
/**
 * Seeds and maintains the "Arabic" home preset (Home / Movies / Series) —
 * rebuilt around where Arabic audiences actually watch: Shahid, MBC, Netflix
 * Arabic, OSN+, WATCH iT, Prime Video, plus regional cinema/drama rows
 * (Egypt, Khaleeji, Levant, Saudi) and a Ramadan row.
 *
 *   node arabic-preset-setup.mjs --preflight-only                          # check every rail, no DB (needs only the TMDB key)
 *   SUPABASE_SERVICE_ROLE_KEY=... node arabic-preset-setup.mjs             # dry run (default)
 *   SUPABASE_SERVICE_ROLE_KEY=... node arabic-preset-setup.mjs --apply     # write
 *   ... --reorder           # renumber our own preset items to match this plan
 *   ... --skip-preflight    # skip live TMDB validation
 *   ... --preset-id=<uuid>  # target a preset explicitly (default: slug "arabic")
 *
 * Every row is a TMDB direct-discover rail (folder_catalogs.filter_params),
 * which the apps fetch straight from TMDB and resolve to IMDb ids — so every
 * tile goes through btttr, and with the preset's locale_tag = 'ar' btttr
 * serves the Arabic poster (Arabic title lettering) instead of the English
 * one. That's why this script also makes sure the preset's locale_tag is
 * 'ar'. MDBList/Letterboxd lists were dropped on purpose: they're static,
 * thin for Arabic, and several were mixing in non-Arabic titles.
 *
 * Idempotent: rows are matched by stable `external_id`s / `source_widget_id`s.
 * Re-running updates in place; admin placement (sort order, style) is never
 * clobbered unless --reorder is passed. Items in the preset that this script
 * didn't create are left alone.
 *
 * TMDB ids used (checked live 2026-12):
 *   networks  3626 MBC Shahid · 963 MBC 1 · 1054 MBC MASR · 2556 MBC 4 ·
 *             1887 MBC Drama · 2554 MBC+ Drama · 213 Netflix · 1675 OSN ·
 *             2555 OSN Yahala · 4786 WATCH iT! ·
 *   providers 8 Netflix · 1715 Shahid · 9|119 Prime Video (watch_region SA)
 *   (Prime Video Arabic *series* has only ~7 titles on TMDB — films only.)
 *   keyword   297545 ramadan
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = 'https://hvfsntdyowapjxobtyli.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PRESET_SLUG = 'arabic';
const PRESET_LOCALE = 'ar';
const PREFIX = 'moonlit:arabic:';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const APPLY = process.argv.includes('--apply');
const PREFLIGHT_ONLY = process.argv.includes('--preflight-only');
const SKIP_PREFLIGHT = process.argv.includes('--skip-preflight');
const REORDER = process.argv.includes('--reorder');
const PRESET_ID_OVERRIDE = arg('preset-id');

/** Rails below this many TMDB results fail preflight — a row that thin reads
 *  as broken on a TV. */
const MIN_RESULTS = 15;

const TAB_FLAGS = {
  home: { ios: 'show_ios_home', mac: 'show_mac_home' },
  movies: { ios: 'show_ios_movies', mac: 'show_mac_movies' },
  series: { ios: 'show_ios_series', mac: 'show_mac_series' },
};

// ── source builders ─────────────────────────────────────────────────────────

const AR = { with_original_language: 'ar', include_adult: 'false' };
const rail = (slug, mediaType, params) => ({
  catalogId: `tmdb.discover.custom.ar-${slug}`,
  mediaType,
  filterParams: { ...AR, ...params },
});
const folder = (name, sources, cover = null) => ({ name, sources, cover });

const POPULAR = { sort_by: 'popularity.desc' };
const NEWEST_TV = { sort_by: 'first_air_date.desc', hide_unreleased: '1', 'vote_count.gte': '1' };
const NEWEST_MOVIE = { sort_by: 'primary_release_date.desc', hide_unreleased: '1', 'vote_count.gte': '3' };
const TOP_TV = { sort_by: 'vote_average.desc', 'vote_count.gte': '15' };
const TOP_MOVIE = { sort_by: 'vote_average.desc', 'vote_count.gte': '40' };

const NET = {
  shahid: '3626',
  mbc: '963|1054|2556|1887|2554',
  netflix: '213',
  osn: '1675|2555',
  watchit: '4786',
};
const GULF = 'SA|AE|KW|QA|BH|OM';
const LEVANT = 'SY|LB|JO|PS';
const MAGHREB = 'MA|DZ|TN';

const S = {
  // Platforms
  shahidPopular: rail('shahid-popular', 'series', { with_networks: NET.shahid, ...POPULAR }),
  shahidNew: rail('shahid-new', 'series', { with_networks: NET.shahid, ...NEWEST_TV }),
  shahidTop: rail('shahid-top', 'series', { with_networks: NET.shahid, sort_by: 'vote_average.desc', 'vote_count.gte': '8' }),
  shahidMovies: rail('shahid-movies', 'movie', { with_watch_providers: '1715', watch_region: 'SA', ...POPULAR }),
  mbc: rail('mbc-popular', 'series', { with_networks: NET.mbc, ...POPULAR }),
  netflixShows: rail('netflix-shows', 'series', { with_networks: NET.netflix, ...POPULAR }),
  netflixMovies: rail('netflix-movies', 'movie', { with_watch_providers: '8', watch_region: 'SA', ...POPULAR }),
  osn: rail('osn', 'series', { with_networks: NET.osn, ...POPULAR }),
  watchit: rail('watchit', 'series', { with_networks: NET.watchit, ...POPULAR }),
  primeMovies: rail('prime-movies', 'movie', { with_watch_providers: '9|119', watch_region: 'SA', ...POPULAR }),

  // Series by region / theme
  ramadan: rail('ramadan', 'series', { with_keywords: '297545', ...POPULAR }),
  egyptSeries: rail('egypt-series', 'series', { with_origin_country: 'EG', ...POPULAR }),
  gulfSeries: rail('gulf-series', 'series', { with_origin_country: GULF, ...POPULAR }),
  levantSeries: rail('levant-series', 'series', { with_origin_country: LEVANT, ...POPULAR }),
  topSeries: rail('top-series', 'series', TOP_TV),
  newSeries: rail('new-series', 'series', NEWEST_TV),
  comedySeries: rail('comedy-series', 'series', { with_genres: '35', ...POPULAR }),
  crimeSeries: rail('crime-series', 'series', { with_genres: '80|9648', ...POPULAR }),
  kidsSeries: rail('kids-series', 'series', { with_genres: '16|10762', ...POPULAR }),

  // Movies
  egyptMovies: rail('egypt-movies', 'movie', { with_origin_country: 'EG', ...POPULAR, 'vote_count.gte': '5' }),
  egyptNew: rail('egypt-new', 'movie', { with_origin_country: 'EG', ...NEWEST_MOVIE }),
  egyptTop: rail('egypt-top', 'movie', { with_origin_country: 'EG', ...TOP_MOVIE }),
  egyptComedy: rail('egypt-comedy', 'movie', { with_origin_country: 'EG', with_genres: '35', ...POPULAR, 'vote_count.gte': '5' }),
  actionMovies: rail('action-movies', 'movie', { with_genres: '28|53', ...POPULAR, 'vote_count.gte': '5' }),
  horrorMovies: rail('horror-movies', 'movie', { with_genres: '27', ...POPULAR, 'vote_count.gte': '3' }),
  dramaMovies: rail('drama-movies', 'movie', { with_genres: '18', ...TOP_MOVIE }),
  saudiMovies: rail('saudi-movies', 'movie', { with_origin_country: 'SA', ...POPULAR }),
  gulfMovies: rail('gulf-movies', 'movie', { with_origin_country: GULF, ...POPULAR }),
  levantMovies: rail('levant-movies', 'movie', { with_origin_country: LEVANT, ...POPULAR }),
  maghrebMovies: rail('maghreb-movies', 'movie', { with_origin_country: MAGHREB, ...POPULAR }),
  classics: rail('classics', 'movie', { sort_by: 'vote_average.desc', 'vote_count.gte': '25', 'primary_release_date.lte': '1999-12-31' }),
  newMovies: rail('new-movies', 'movie', NEWEST_MOVIE),
  topMovies: rail('top-movies', 'movie', TOP_MOVIE),
  historyMovies: rail('history-movies', 'movie', { with_genres: '36|10752', ...POPULAR, 'vote_count.gte': '5' }),
  animation: rail('animation-movies', 'movie', { with_genres: '16', ...POPULAR }),
};

// Row titles are Arabic — the preset is an Arabic-language home, and its
// Genres/Languages browse collections are already Arabic.
const WIDGETS = [
  // ── HOME — one row per widget, the platforms first ──────────────────────
  { tab: 'home', slug: 'home-shahid', title: 'الأكثر مشاهدة على شاهد', expand: false, folders: [folder('شاهد', [S.shahidPopular])] },
  { tab: 'home', slug: 'home-netflix', title: 'نتفليكس العربي', expand: false, folders: [folder('نتفليكس العربي', [S.netflixShows, S.netflixMovies])] },
  { tab: 'home', slug: 'home-ramadan', title: 'مسلسلات رمضان', expand: false, folders: [folder('مسلسلات رمضان', [S.ramadan])] },
  { tab: 'home', slug: 'home-new-series', title: 'جديد المسلسلات', expand: false, folders: [folder('جديد المسلسلات', [S.shahidNew, S.newSeries])] },
  { tab: 'home', slug: 'home-mbc', title: 'دراما MBC', expand: false, folders: [folder('MBC', [S.mbc])] },
  { tab: 'home', slug: 'home-egypt-cinema', title: 'السينما المصرية', expand: false, folders: [folder('السينما المصرية', [S.egyptMovies])] },
  { tab: 'home', slug: 'home-gulf', title: 'الدراما الخليجية', expand: false, folders: [folder('الدراما الخليجية', [S.gulfSeries])] },
  { tab: 'home', slug: 'home-levant', title: 'الدراما الشامية', expand: false, folders: [folder('الدراما الشامية', [S.levantSeries])] },
  { tab: 'home', slug: 'home-new-movies', title: 'أحدث الأفلام العربية', expand: false, folders: [folder('أحدث الأفلام العربية', [S.newMovies])] },
  { tab: 'home', slug: 'home-egypt-comedy', title: 'كوميديا مصرية', expand: false, folders: [folder('كوميديا مصرية', [S.egyptComedy, S.comedySeries])] },
  { tab: 'home', slug: 'home-osn-watchit', title: 'OSN+ و WATCH iT', expand: false, folders: [folder('OSN+ و WATCH iT', [S.osn, S.watchit])] },
  { tab: 'home', slug: 'home-action', title: 'أكشن وإثارة', expand: false, folders: [folder('أكشن وإثارة', [S.actionMovies, S.crimeSeries])] },
  { tab: 'home', slug: 'home-saudi', title: 'السينما السعودية', expand: false, folders: [folder('السينما السعودية', [S.saudiMovies])] },
  { tab: 'home', slug: 'home-top', title: 'الأعلى تقييماً', expand: false, folders: [folder('الأعلى تقييماً', [S.topSeries, S.topMovies])] },
  { tab: 'home', slug: 'home-classics', title: 'كلاسيكيات الزمن الجميل', expand: false, folders: [folder('كلاسيكيات الزمن الجميل', [S.classics])] },
  { tab: 'home', slug: 'home-horror', title: 'رعب عربي', expand: false, folders: [folder('رعب عربي', [S.horrorMovies])] },

  // ── MOVIES (expanded rows) ──────────────────────────────────────────────
  {
    tab: 'movies', slug: 'movies-streaming', title: 'على المنصات',
    folders: [
      folder('أفلام نتفليكس العربية', [S.netflixMovies]),
      folder('أفلام شاهد', [S.shahidMovies]),
      folder('أفلام عربية على Prime Video', [S.primeMovies]),
    ],
  },
  {
    tab: 'movies', slug: 'movies-egypt', title: 'السينما المصرية',
    folders: [
      folder('الأكثر شعبية', [S.egyptMovies]),
      folder('أحدث الأفلام المصرية', [S.egyptNew]),
      folder('أفضل الأفلام المصرية', [S.egyptTop]),
      folder('كوميديا مصرية', [S.egyptComedy]),
    ],
  },
  {
    tab: 'movies', slug: 'movies-region', title: 'سينما العالم العربي',
    folders: [
      folder('السينما السعودية', [S.saudiMovies]),
      folder('السينما الخليجية', [S.gulfMovies]),
      folder('سينما الشام', [S.levantMovies]),
      folder('سينما المغرب العربي', [S.maghrebMovies]),
    ],
  },
  {
    tab: 'movies', slug: 'movies-genres', title: 'حسب النوع',
    folders: [
      folder('أكشن وإثارة', [S.actionMovies]),
      folder('دراما', [S.dramaMovies]),
      folder('رعب', [S.horrorMovies]),
      folder('تاريخي وحربي', [S.historyMovies]),
      folder('رسوم متحركة', [S.animation]),
    ],
  },
  {
    tab: 'movies', slug: 'movies-best', title: 'الأفضل',
    folders: [
      folder('الأعلى تقييماً', [S.topMovies]),
      folder('كلاسيكيات الزمن الجميل', [S.classics]),
      folder('أحدث الأفلام', [S.newMovies]),
    ],
  },

  // ── SERIES (expanded rows) ──────────────────────────────────────────────
  {
    tab: 'series', slug: 'series-shahid', title: 'شاهد',
    folders: [
      folder('الأكثر مشاهدة على شاهد', [S.shahidPopular]),
      folder('جديد شاهد', [S.shahidNew]),
      folder('الأعلى تقييماً على شاهد', [S.shahidTop]),
    ],
  },
  {
    tab: 'series', slug: 'series-platforms', title: 'المنصات والقنوات',
    folders: [
      folder('نتفليكس العربي', [S.netflixShows]),
      folder('MBC', [S.mbc]),
      folder('OSN+', [S.osn]),
      folder('WATCH iT', [S.watchit]),
    ],
  },
  {
    tab: 'series', slug: 'series-region', title: 'دراما عربية',
    folders: [
      folder('مسلسلات رمضان', [S.ramadan]),
      folder('مسلسلات مصرية', [S.egyptSeries]),
      folder('الدراما الخليجية', [S.gulfSeries]),
      folder('الدراما الشامية', [S.levantSeries]),
    ],
  },
  {
    tab: 'series', slug: 'series-genres', title: 'حسب النوع',
    folders: [
      folder('جريمة وغموض', [S.crimeSeries]),
      folder('كوميديا', [S.comedySeries]),
      folder('الأعلى تقييماً', [S.topSeries]),
      folder('جديد المسلسلات', [S.newSeries]),
      folder('للأطفال', [S.kidsSeries]),
    ],
  },
];

// ── helpers ─────────────────────────────────────────────────────────────────

// Folder names are Arabic, so external ids are keyed by position-stable
// ASCII slugs derived from the source rails rather than the display name.
const folderKey = (f) => f.sources.map((s) => s.catalogId.replace('tmdb.discover.custom.ar-', '')).join('+');
const collectionExternalId = (widget) => `${PREFIX}collection:${widget.slug}`;
const folderExternalId = (widget, f) => `${PREFIX}folder:${widget.slug}:${folderKey(f)}`;
const presetWidgetId = (widget) => `${PREFIX}widget:${widget.tab}:${widget.slug}`;

async function chunked(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
    await new Promise((r) => setTimeout(r, 150));
  }
  return out;
}

function readTMDBKey() {
  if (process.env.TMDB_API_KEY) return process.env.TMDB_API_KEY;
  // The portal is a submodule of moonlit-web; the apps' config sits beside it.
  for (const rel of ['../Packages/MoonlitCore/Sources/MoonlitCore/Supabase/SupabaseConfig.swift',
                     '../moonlit-web/Packages/MoonlitCore/Sources/MoonlitCore/Supabase/SupabaseConfig.swift']) {
    try {
      const m = fs.readFileSync(path.resolve(__dirname, rel), 'utf8').match(/tmdbApiKey\s*=\s*"([^"]+)"/);
      if (m) return m[1];
    } catch { /* try next */ }
  }
  return null;
}

// ── preflight ───────────────────────────────────────────────────────────────

/** Mirrors the app's TMDBDiscoverService: Moonlit-only params never reach TMDB. */
function tmdbParams(filterParams) {
  const p = { ...filterParams };
  delete p.hide_unreleased;
  return p;
}

async function preflight() {
  const unique = new Map();
  for (const w of WIDGETS) for (const f of w.folders) for (const s of f.sources) unique.set(`${s.mediaType}:${s.catalogId}`, s);
  const rails = [...unique.values()];
  const tmdbKey = readTMDBKey();
  if (!tmdbKey) {
    console.error('TMDB API key not found (set TMDB_API_KEY, or run from inside moonlit-web) — use --skip-preflight to override.');
    process.exit(1);
  }

  console.log(`Preflight: ${rails.length} TMDB rails (min ${MIN_RESULTS} results each)`);
  const failures = [];
  const rows = await chunked(rails, 4, async (s) => {
    const kind = s.mediaType === 'series' ? 'tv' : 'movie';
    const params = new URLSearchParams({ ...tmdbParams(s.filterParams), api_key: tmdbKey });
    try {
      const res = await fetch(`https://api.themoviedb.org/3/discover/${kind}?${params}`, { signal: AbortSignal.timeout(25000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const n = json.total_results ?? 0;
      const sample = (json.results || []).slice(0, 3).map((r) => r.name || r.title).join(', ');
      if (n < MIN_RESULTS) failures.push(`${s.catalogId}: only ${n} result(s)`);
      return { id: s.catalogId, n, sample };
    } catch (e) {
      failures.push(`${s.catalogId}: ${e.message}`);
      return { id: s.catalogId, n: 0, sample: e.message };
    }
  });
  for (const r of rows) console.log(`  ${String(r.n).padStart(5)}  ${r.id.replace('tmdb.discover.custom.', '').padEnd(22)} ${r.sample}`);

  if (failures.length) {
    console.error(`\nPreflight failed for ${failures.length} rail(s):`);
    for (const f of failures) console.error(`  ✗ ${f}`);
    console.error('\nNothing was written. Fix the plan or use --skip-preflight to override.');
    process.exit(1);
  }
  console.log(`Preflight OK — all ${rails.length} rails have depth.\n`);
}

// ── db sync ─────────────────────────────────────────────────────────────────

let sb;

async function resolvePreset() {
  let query = sb.from('home_presets').select('id, slug, name, is_active, locale_tag');
  query = PRESET_ID_OVERRIDE ? query.eq('id', PRESET_ID_OVERRIDE) : query.eq('slug', PRESET_SLUG);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(PRESET_ID_OVERRIDE ? `Preset ${PRESET_ID_OVERRIDE} not found` : `No preset with slug "${PRESET_SLUG}" — pass --preset-id=<uuid>`);
  return data;
}

/** The apps pick Arabic btttr posters from the preset's locale_tag. */
async function ensureLocale(preset) {
  if (preset.locale_tag === PRESET_LOCALE) return `locale_tag already "${PRESET_LOCALE}"`;
  if (APPLY) {
    const { error } = await sb.from('home_presets').update({ locale_tag: PRESET_LOCALE }).eq('id', preset.id);
    if (error) throw new Error(`locale update: ${error.message}`);
  }
  return `${APPLY ? 'set' : 'would set'} locale_tag "${preset.locale_tag ?? ''}" → "${PRESET_LOCALE}"`;
}

async function syncCollection(widget, nextCollectionOrder) {
  const externalId = collectionExternalId(widget);
  const { data: existing } = await sb.from('collections').select('id').eq('external_id', externalId).maybeSingle();
  const flags = { [TAB_FLAGS[widget.tab].ios]: true, [TAB_FLAGS[widget.tab].mac]: true };

  if (existing) {
    if (APPLY) {
      const { error } = await sb.from('collections').update({ name: widget.title, status: 'published', ...flags }).eq('id', existing.id);
      if (error) throw new Error(`collection update: ${error.message}`);
    }
    return { id: existing.id, action: 'update' };
  }
  if (!APPLY) return { id: null, action: 'create' };
  const { data, error } = await sb.from('collections').insert({
    name: widget.title,
    view_mode: 'FOLLOW_LAYOUT',
    status: 'published',
    sort_order: nextCollectionOrder,
    external_id: externalId,
    ...flags,
  }).select('id').single();
  if (error || !data) throw new Error(`collection insert: ${error?.message}`);
  return { id: data.id, action: 'create' };
}

async function syncFolders(widget, collectionId) {
  const { data: existingFolders } = await sb.from('folders').select('id, external_id').eq('collection_id', collectionId);
  const byExternal = new Map((existingFolders || []).filter((f) => f.external_id).map((f) => [f.external_id, f.id]));
  const planned = new Set();
  let created = 0, updated = 0, sources = 0;

  for (let i = 0; i < widget.folders.length; i++) {
    const f = widget.folders[i];
    const externalId = folderExternalId(widget, f);
    planned.add(externalId);
    const patch = { collection_id: collectionId, name: f.name, cover_image: f.cover ?? null, tile_shape: 'poster', sort_order: i };

    let folderId = byExternal.get(externalId) ?? null;
    if (folderId) {
      updated++;
      if (APPLY) {
        const { error } = await sb.from('folders').update(patch).eq('id', folderId);
        if (error) throw new Error(`folder update (${f.name}): ${error.message}`);
      }
    } else {
      created++;
      if (APPLY) {
        const { data, error } = await sb.from('folders').insert({ ...patch, external_id: externalId }).select('id').single();
        if (error || !data) throw new Error(`folder insert (${f.name}): ${error?.message}`);
        folderId = data.id;
      }
    }

    if (APPLY && folderId) {
      await sb.from('folder_catalogs').delete().eq('folder_id', folderId);
      await sb.from('folder_sources').delete().eq('folder_id', folderId);
      const { error } = await sb.from('folder_catalogs').insert(f.sources.map((s) => ({
        folder_id: folderId,
        catalog_id: s.catalogId,
        media_type: s.mediaType,
        genre: null,
        extras: null,
        filter_params: s.filterParams,
      })));
      if (error) throw new Error(`sources insert (${f.name}): ${error.message}`);
    }
    sources += f.sources.length;
  }

  for (const [externalId, folderId] of byExternal) {
    if (!externalId.startsWith(`${PREFIX}folder:${widget.slug}:`) || planned.has(externalId)) continue;
    if (APPLY) {
      await sb.from('folder_catalogs').delete().eq('folder_id', folderId);
      await sb.from('folder_sources').delete().eq('folder_id', folderId);
      await sb.from('folders').delete().eq('id', folderId);
    }
    console.log(`  prune: ${APPLY ? 'removed' : 'would remove'} stale folder ${externalId}`);
  }
  return { created, updated, sources };
}

async function upsertPresetItem(presetId, widget, collectionId, order, existingByKey) {
  const key = presetWidgetId(widget);
  const existing = existingByKey.get(key);
  const patch = {
    title: widget.title,
    data_source: { kind: 'collection', collectionId },
    expand_folders: widget.expand ?? (widget.tab !== 'home'),
  };
  if (existing) {
    if (APPLY) {
      const { error } = await sb.from('home_preset_items').update(patch).eq('id', existing.id);
      if (error) throw new Error(`preset item update (${widget.title}): ${error.message}`);
    }
    return 'updated';
  }
  if (!APPLY) return 'created';
  const { error } = await sb.from('home_preset_items').insert({
    preset_id: presetId,
    tab: widget.tab,
    media_type: null,
    style: 'standard',
    sort_order: order,
    source_widget_id: key,
    ...patch,
  });
  if (error) throw new Error(`preset item insert (${widget.title}): ${error.message}`);
  return 'created';
}

/** Our own items that are no longer in WIDGETS (a slug was renamed/dropped). */
async function pruneRetiredItems(presetId, existingItems) {
  const planned = new Set(WIDGETS.map(presetWidgetId));
  const lines = [];
  for (const item of existingItems) {
    if (!item.source_widget_id?.startsWith(PREFIX) || planned.has(item.source_widget_id)) continue;
    if (APPLY) {
      const { error } = await sb.from('home_preset_items').delete().eq('id', item.id).eq('preset_id', presetId);
      if (error) throw new Error(`retire ${item.source_widget_id}: ${error.message}`);
    }
    lines.push(`${APPLY ? 'removed' : 'would remove'} ${item.source_widget_id}`);
  }
  return lines;
}

/** Lists items in the preset this script doesn't own, so the admin can see
 *  what the old hand-built layout still has (and hide/delete it in the
 *  portal). Never touched automatically. */
function reportForeignItems(existingItems) {
  return existingItems
    .filter((i) => !i.source_widget_id?.startsWith(PREFIX))
    .map((i) => `${i.tab.padEnd(6)} #${String(i.sort_order).padStart(2)}  ${i.title ?? '(untitled)'}`);
}

async function reorderItems(presetId) {
  const { data: items } = await sb.from('home_preset_items').select('id, tab, source_widget_id, sort_order').eq('preset_id', presetId);
  const lines = [];
  for (const tab of ['home', 'movies', 'series']) {
    const ours = new Map((items || []).filter((i) => i.tab === tab && i.source_widget_id?.startsWith(PREFIX)).map((i) => [i.source_widget_id, i]));
    let index = 0;
    for (const key of WIDGETS.filter((w) => w.tab === tab).map(presetWidgetId)) {
      const item = ours.get(key);
      if (!item) continue;
      if (item.sort_order !== index) {
        if (APPLY) {
          const { error } = await sb.from('home_preset_items').update({ sort_order: index }).eq('id', item.id);
          if (error) throw new Error(`reorder (${key}): ${error.message}`);
        }
        lines.push(`${tab}: ${key.slice(PREFIX.length)} ${item.sort_order} → ${index}`);
      }
      index++;
    }
  }
  return lines;
}

// ── main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`== Moonlit Arabic preset seed — ${PREFLIGHT_ONLY ? 'PREFLIGHT ONLY' : APPLY ? 'APPLY' : 'DRY RUN'} ==\n`);

  if (!SKIP_PREFLIGHT) await preflight();
  else console.log('Preflight skipped.\n');
  if (PREFLIGHT_ONLY) return;

  if (!SERVICE_KEY) {
    console.error('Missing SUPABASE_SERVICE_ROLE_KEY.');
    console.error('Run as: SUPABASE_SERVICE_ROLE_KEY=<key> node arabic-preset-setup.mjs [--apply]');
    process.exit(1);
  }
  sb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  const preset = await resolvePreset();
  console.log(`Preset: "${preset.name}" (${preset.slug}, ${preset.id}) · active=${preset.is_active}`);
  console.log(`  ${await ensureLocale(preset)}\n`);

  const { data: existingItems = [] } = await sb
    .from('home_preset_items')
    .select('id, tab, title, source_widget_id, sort_order')
    .eq('preset_id', preset.id)
    .order('sort_order');
  const itemsByKey = new Map(existingItems.filter((i) => i.source_widget_id).map((i) => [i.source_widget_id, i]));
  const nextOrderByTab = {};
  for (const tab of ['home', 'movies', 'series']) {
    nextOrderByTab[tab] = Math.max(-1, ...existingItems.filter((i) => i.tab === tab).map((i) => i.sort_order ?? 0)) + 1;
  }

  const retired = await pruneRetiredItems(preset.id, existingItems);
  if (retired.length) {
    console.log('RETIRED');
    for (const l of retired) console.log(`  ${l}`);
    console.log('');
  }

  const { data: maxCollection } = await sb.from('collections').select('sort_order').order('sort_order', { ascending: false }).limit(1);
  let nextCollectionOrder = (maxCollection?.[0]?.sort_order ?? -1) + 1;
  const stats = { cCreated: 0, cUpdated: 0, fCreated: 0, fUpdated: 0, sources: 0, iCreated: 0, iUpdated: 0 };

  for (const tab of ['home', 'movies', 'series']) {
    console.log(tab.toUpperCase());
    for (const widget of WIDGETS.filter((w) => w.tab === tab)) {
      const collection = await syncCollection(widget, nextCollectionOrder);
      if (collection.action === 'create') { nextCollectionOrder++; stats.cCreated++; } else stats.cUpdated++;
      let fs_ = { created: widget.folders.length, updated: 0, sources: widget.folders.reduce((n, f) => n + f.sources.length, 0) };
      if (collection.id) fs_ = await syncFolders(widget, collection.id);
      stats.fCreated += fs_.created; stats.fUpdated += fs_.updated; stats.sources += fs_.sources;
      const itemAction = await upsertPresetItem(preset.id, widget, collection.id ?? '<created>', nextOrderByTab[tab]++, itemsByKey);
      if (itemAction === 'created') stats.iCreated++; else stats.iUpdated++;
      console.log(`  [${collection.action}/${itemAction}] ${widget.slug.padEnd(20)} ${widget.title} · ${widget.folders.length} folder(s) · ${fs_.sources} source(s)`);
    }
    console.log('');
  }

  if (REORDER) {
    console.log('REORDER');
    const lines = await reorderItems(preset.id);
    for (const l of lines.length ? lines : ['already in plan order']) console.log(`  ${l}`);
    console.log('');
  }

  const foreign = reportForeignItems(existingItems);
  if (foreign.length) {
    console.log(`NOT MANAGED BY THIS SCRIPT (${foreign.length}) — the old layout; hide or delete in the portal if you don't want them:`);
    for (const l of foreign) console.log(`  ${l}`);
    console.log('');
  }

  console.log('Summary');
  console.log(`  collections:  ${stats.cCreated} created · ${stats.cUpdated} updated`);
  console.log(`  folders:      ${stats.fCreated} created · ${stats.fUpdated} updated`);
  console.log(`  sources:      ${stats.sources} written`);
  console.log(`  preset items: ${stats.iCreated} created · ${stats.iUpdated} updated`);
  console.log(APPLY ? '\nDone.' : '\nDry run — nothing written. Re-run with --apply (add --reorder to put these rows first).');
}

main().catch((err) => {
  console.error('\nFailed:', err.message || err);
  process.exit(1);
});
