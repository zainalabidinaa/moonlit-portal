import { useEffect, useMemo, useState } from 'react';
import { CollectionDial, DIAL_TONES, type DialStop } from '../../components/landing/CollectionDial';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Reveal } from '../../components/landing/Reveal';
import { SectionHead } from '../../components/landing/SectionHead';
import { PosterRails, type RailPoster } from '../../components/landing/PosterRails';
import { FeatureBento } from '../../components/landing/FeatureBento';
import { CollectionsShowcase } from '../../components/landing/CollectionsShowcase';
import { Devices } from '../../components/landing/Devices';
import { PlansGrid } from '../../components/landing/PlansGrid';
import { CtaBand } from '../../components/landing/CtaBand';
import { AppleIcon, CheckIcon, GlobeIcon, PhoneIcon, TvIcon, WindowsIcon } from '../../components/landing/PlatformIcons';
import { useTrending, posterUrl, backdropUrl } from '../../hooks/useTrending';
import { useCollectionPreviews } from '../../hooks/useCollectionPreviews';
import { PLANS } from '../../lib/plans';
import { Glow } from '../../components/ui/Glow';

const heroMeta = [`From ${PLANS[1].price} a month`, 'No ads, cancel anytime', 'Up to 4 profiles'];

/** Shown on the dial when the public collections cannot be read (RLS, offline). */
const FALLBACK_STOPS = ['Crime Vault', 'Comedy Favorites', 'Action Essentials', 'Drama Must-Sees', 'Family & Animation', 'Fantasy Realm', 'Horror Vault', 'Mystery Vault', 'Sci-Fi Vault', 'Thriller Picks'];

const strip = [
  { icon: <AppleIcon className="h-[18px] w-[18px]" />, label: 'Mac' },
  { icon: <PhoneIcon className="h-[18px] w-[18px]" />, label: 'iPhone & iPad' },
  { icon: <GlobeIcon className="h-[18px] w-[18px]" />, label: 'Web' },
  { icon: <TvIcon className="h-[18px] w-[18px]" />, label: 'Apple TV', soon: true },
  { icon: <WindowsIcon className="h-[18px] w-[18px]" />, label: 'Windows', soon: true },
];

export default function LandingPage() {
  const { session } = useAuth();
  const trending = useTrending();
  const { collections } = useCollectionPreviews();

  // Real TMDB posters only. Folder and collection covers are admin widget
  // art (genre tiles with text baked in, landscape crops), so they never go
  // into anything presented as a poster.
  const posters = useMemo(() => trending.map((t) => posterUrl(t)).filter((s): s is string => !!s), [trending]);
  const rail: RailPoster[] = useMemo(
    () => trending
      .filter((t) => t.poster_path)
      .map((t) => ({ key: `t-${t.media_type}-${t.id}`, src: posterUrl(t) as string, title: t.title, sub: t.media_type === 'tv' ? 'Series' : 'Film' })),
    [trending]
  );

  // Landscape stills for the player and continue-watching mockups, also TMDB.
  const stills = useMemo(
    () => trending.map((t) => ({ t, src: backdropUrl(t) })).filter((x): x is { t: typeof trending[number]; src: string } => !!x.src),
    [trending]
  );
  const continueArt = stills.slice(1, 4).map(({ t, src }, i) => ({
    src,
    title: t.title,
    sub: t.media_type === 'tv' ? ['S2 E4 · 31 min left', 'S1 E6 · 39 min left', 'S3 E1 · 18 min left'][i] : ['1:12:40 left', '48 min left', '1:31:05 left'][i],
    pct: [42, 61, 55][i],
    device: ['MAC', 'IPHONE', 'WEB'][i],
  }));
  const curatedArt = posters.length > 8 ? posters.slice(-8) : posters.slice(0, 8);

  // Dial stops: the real collections (or a fallback list), each with a slice of artwork.
  const stops: DialStop[] = useMemo(() => {
    const names = collections.length ? collections.slice(0, 12).map((c) => ({ id: c.id, name: c.name })) : FALLBACK_STOPS.map((name) => ({ id: name, name }));
    return names.map((c, i) => ({ ...c, posters: posters.length ? Array.from({ length: 5 }, (_, j) => posters[(i * 5 + j) % posters.length]) : [] }));
  }, [collections, posters]);
  const [dialIndex, setDialIndex] = useState(0);
  // Fade the "Tuned to" panel out, swap its content, fade back in.
  const [shownIndex, setShownIndex] = useState(0);
  const [swap, setSwap] = useState(false);
  useEffect(() => {
    if (dialIndex === shownIndex) return;
    setSwap(true);
    const t = setTimeout(() => { setShownIndex(dialIndex); setSwap(false); }, 320);
    return () => clearTimeout(t);
  }, [dialIndex, shownIndex]);
  const stop = stops[dialIndex];
  const shown = stops[shownIndex];
  const tone = DIAL_TONES[dialIndex % DIAL_TONES.length];

  return (
    <div className="min-h-screen bg-bg">
      <Navbar transparent />

      {/* HERO: turn the dial, the page re-tints to the collection tuned in */}
      <section className="dial-hero relative isolate overflow-hidden pb-14 pt-[calc(var(--nav-h)+48px)] lg:min-h-[max(100svh,760px)]" style={{ ['--tone' as string]: tone }}>
        <div className="tone-wash" aria-hidden="true" />
        {stop?.posters[0] && (
          <img src={stop.posters[0]} alt="" aria-hidden="true" className="pointer-events-none absolute -right-[6%] -top-[10%] -z-10 h-[120%] w-[62%] object-cover opacity-25 blur-[70px] saturate-150 transition-opacity duration-700" />
        )}
        <div className="relative mx-auto max-w-[1240px] px-5 md:px-8">
          <div className="intro relative z-[2] max-w-[600px]">
            <p className="kicker">Curated streaming for the whole household</p>
            <h1 className="mt-5 text-[clamp(44px,5.6vw,80px)] font-extrabold leading-[.95] tracking-[-.045em]">
              Turn the dial.<br /><span className="tone-text">Something good</span><br />is on.
            </h1>
            <p className="mt-6 max-w-[32em] text-[18px] leading-relaxed text-[#d3d7df]">
              Axis is streaming arranged by people, not a feed. Pick a mood, press play, and it opens in 4K on your Mac, iPhone, Windows PC or the web.
            </p>

            <div className="mt-8 max-w-[480px] border-t border-white/10 pt-5" aria-live="polite">
              <div className="flex items-center gap-2 text-[13px] text-muted">
                <i className="h-[7px] w-[7px] rounded-full bg-[var(--tone)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--tone)_22%,transparent)] transition-colors duration-700" />
                Tuned to
              </div>
              <div className={`poster-swap mt-1.5 font-display text-[30px] font-bold leading-tight tracking-[-.02em] ${swap ? 'is-out' : ''}`}>{shown?.name}</div>
              <div className="text-sm text-muted">Films and series · curated by the Axis team · updated weekly</div>
              <div className="mt-4 flex gap-2" aria-hidden="true">
                {(shown?.posters ?? []).slice(0, 5).map((src, j) => (
                  <img key={`${shownIndex}-${j}`} src={src} alt="" style={{ transitionDelay: `${j * 50}ms` }}
                    className={`poster-swap aspect-[2/3] w-[62px] rounded-md object-cover shadow-[0_10px_24px_-10px_#000,0_0_0_1px_rgba(255,255,255,.08)] ${swap ? 'is-out' : ''}`} />
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Glow strength={1} duration={2.6}>
                <Link to={session ? '/profiles' : '/signup'} className="btn btn-tone btn-lg">
                  <span>{session ? 'Open Axis' : 'Start watching'}</span>
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              </Glow>
              <Link to="/catalog" className="btn btn-glass btn-lg"><span>Browse the catalog</span></Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted">
              {heroMeta.map((m) => (
                <span key={m} className="inline-flex items-center gap-2"><CheckIcon className="h-4 w-4 tone-text" />{m}</span>
              ))}
            </div>
          </div>
        </div>
        <CollectionDial stops={stops} index={dialIndex} onChange={setDialIndex} />
        <p className="relative mx-auto mt-6 hidden max-w-[1240px] px-5 text-right text-[12.5px] text-faint md:px-8 lg:block">Drag, scroll or click a name on the dial</p>
      </section>

      {/* PLATFORM STRIP */}
      <div className="border-y border-border bg-bg">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-7 gap-y-3 px-5 py-[18px] text-sm font-medium text-muted md:px-8">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {strip.map((p) => (
              <span key={p.label} className="inline-flex items-center gap-2">
                {p.icon}{p.label}
                {p.soon && <em className="rounded border border-border-strong px-1.5 py-0.5 font-mono text-[10px] not-italic text-faint">soon</em>}
              </span>
            ))}
          </div>
          <span>One account. Same library on every screen.</span>
        </div>
      </div>

      <PosterRails posters={rail} caption="A slice of what is on Axis this week. Artwork courtesy of TMDB." />

      <FeatureBento
        playerBackdrop={stills[0]?.src}
        playerTitle={stills[0]?.t.title}
        continueArt={continueArt}
        curatedArt={curatedArt}
      />

      <CollectionsShowcase collections={collections} posters={posters} />

      <Devices />

      {/* PRICING SUMMARY */}
      <section className="py-20 md:py-[120px]">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <Reveal className="mb-11">
            <SectionHead
              center
              kicker="Pricing"
              title="Two plans and an invite."
              lede="Every plan includes the full curated catalog and every device. Cancel any time from Billing."
            />
          </Reveal>
          <PlansGrid />
          <p className="mt-[18px] text-center text-[13px] text-faint">
            Prices in USD. Streams are simultaneous streams per account.{' '}
            <Link to="/pricing" className="text-accent">Compare plans in detail →</Link>
          </p>
        </div>
      </section>

      <CtaBand posters={posters.length > 12 ? posters.slice(6, 11) : posters.slice(0, 5)} signedIn={!!session} />

      <Footer />
    </div>
  );
}
