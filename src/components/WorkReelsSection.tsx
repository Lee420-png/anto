import { RefObject, useEffect, useRef, useState } from 'react';
import { clamp, DECK_KEYS, WORK_REELS, WorkReelItem } from '../constants';

interface WorkReelsSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  worksTop: number;
  printDistance: number;
  viewportHeight: number;
  scrollY: number;
  isTablet: boolean;
  isMobile: boolean;
  onBookNow: () => void;
}

function formatTimecode(printProgress: number, totalFrames: number): string {
  const frames = Math.round(clamp(printProgress, 0, 1) * totalFrames);
  const fps = 24;
  const f = frames % fps;
  const totalSeconds = Math.floor(frames / fps);
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(m)}:${pad(s)}:${pad(f)}`;
}

function AnimatedGifPreview({ work }: { work: WorkReelItem }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgsRef = useRef<HTMLImageElement[]>([]);
  const [loadedCount, setLoadedCount] = useState(0);

  useEffect(() => {
    if (work.gifUrl) return;
    let active = true;
    const loaded: HTMLImageElement[] = [];

    work.frames.forEach((src, idx) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        if (!active) return;
        loaded[idx] = img;
        imgsRef.current = loaded;
        setLoadedCount((c) => c + 1);
      };
    });

    return () => {
      active = false;
    };
  }, [work.gifUrl, work.frames]);

  useEffect(() => {
    if (work.gifUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();
    const cutDuration = 1.15;

    const draw = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const imgs = imgsRef.current.filter(Boolean);
      if (imgs.length === 0) return;

      const elapsed = prefersReducedMotion ? 0 : (now - start) / 1000;
      const totalCycle = imgs.length * cutDuration;
      const tInCycle = elapsed % totalCycle;
      const idx = Math.floor(tInCycle / cutDuration) % imgs.length;
      const localT = (tInCycle % cutDuration) / cutDuration;

      const img = imgs[idx];
      if (!img || !img.naturalWidth) return;

      const zoom = 1.06 + localT * 0.08;
      const panX = (idx % 2 === 0 ? 1 : -1) * (localT - 0.5) * 0.04;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (w - drawW) * (0.5 + panX);
      const dy = (h - drawH) * 0.45;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Subtle cinema vignette & warm flash on cut boundary
      if (!prefersReducedMotion && localT < 0.09) {
        const flash = (1 - localT / 0.09) * 0.18;
        ctx.fillStyle = `rgba(241, 238, 232, ${flash.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [work.gifUrl, loadedCount]);

  if (work.gifUrl) {
    return (
      <img
        src={work.gifUrl}
        alt={`${work.title} animated preview`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={300}
      className="w-full h-full block transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
}

interface WorkDeckCardProps {
  work: WorkReelItem;
  worksTop: number;
  printDistance: number;
  viewportHeight: number;
  scrollY: number;
  isTablet: boolean;
  isMobile: boolean;
  onPendingDrive: (work: WorkReelItem) => void;
  isPendingSelected: boolean;
}

function WorkDeckCard({
  work,
  worksTop,
  printDistance,
  viewportHeight,
  scrollY,
  isTablet,
  isMobile,
  onPendingDrive,
  isPendingSelected,
}: WorkDeckCardProps) {
  const columnRef = useRef<HTMLDivElement>(null);

  let print = 0;
  if (isMobile) {
    const colTop =
      columnRef.current?.getBoundingClientRect().top ?? viewportHeight;
    print = clamp(
      (0.92 * viewportHeight - colTop) / (0.55 * viewportHeight),
      0,
      1
    );
  } else {
    const denom = Math.max(1, printDistance);
    print = clamp(
      ((scrollY - worksTop) / denom - work.offset) / 0.88,
      0,
      1
    );
  }

  const timecode = formatTimecode(print, work.durationFrames);

  const widthCss = isMobile
    ? 'calc(320 * var(--u))'
    : isTablet
      ? 'calc(278 * var(--u))'
      : 'calc(326 * var(--u))';

  const hasDriveLink = Boolean(work.driveUrl && work.driveUrl.trim().length > 0);

  const stripInner = (
    <div
      className="hs-receipt-paper font-mono-dm w-full group"
      style={{
        padding: 'calc(26 * var(--u)) calc(14 * var(--u)) calc(30 * var(--u))',
        fontSize: 'calc(12.5 * var(--u))',
        lineHeight: 1.4,
        color: 'var(--ink)',
        clipPath: `inset(0 0 ${(1 - print) * 100}% 0)`,
        transform: `translate3d(0, ${(1 - print) * -8}px, 0)`,
        willChange: 'clip-path, transform',
      }}
    >
      <div className="text-center">
        <div
          style={{
            fontWeight: 500,
            fontSize: 'calc(14.5 * var(--u))',
            letterSpacing: '0.12em',
          }}
        >
          ANTO STUDIOS
        </div>
        <div
          style={{
            fontWeight: 400,
            fontSize: 'calc(11 * var(--u))',
            letterSpacing: '0.14em',
            marginTop: 'calc(2 * var(--u))',
          }}
        >
          {work.reelLabel} · {work.category.toUpperCase()}
        </div>
      </div>

      <div
        style={{
          borderTop: '1px dashed rgba(20, 24, 33, 0.35)',
          margin: 'calc(11 * var(--u)) 0',
        }}
      />

      {/* Animated GIF preview frame */}
      <div
        className="relative w-full overflow-hidden bg-[#141821]"
        style={{
          aspectRatio: '16 / 10',
          borderRadius: 'calc(3 * var(--u))',
        }}
      >
        <AnimatedGifPreview work={work} />
        <span
          aria-hidden="true"
          className="font-mono-dm absolute pointer-events-none"
          style={{
            bottom: 'calc(6 * var(--u))',
            right: 'calc(8 * var(--u))',
            fontSize: 'calc(10 * var(--u))',
            letterSpacing: '0.08em',
            color: 'rgba(241, 238, 232, 0.9)',
            backgroundColor: 'rgba(15, 20, 30, 0.72)',
            padding: 'calc(2 * var(--u)) calc(6 * var(--u))',
          }}
        >
          GIF
        </span>
      </div>

      <div
        className="flex items-baseline justify-between gap-2"
        style={{ marginTop: 'calc(11 * var(--u))' }}
      >
        <span className="font-medium uppercase">{work.title}</span>
        <span className="tabular-nums">{work.durationLabel}</span>
      </div>

      <div
        style={{
          borderTop: '1px dashed rgba(20, 24, 33, 0.35)',
          margin: 'calc(11 * var(--u)) 0',
        }}
      />

      <div className="flex items-baseline justify-between font-medium">
        <span>OPEN IN DRIVE</span>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          ↗
        </span>
      </div>
    </div>
  );

  return (
    <div
      ref={columnRef}
      className="flex flex-col items-center"
      style={{ width: widthCss }}
    >
      {/* Hardware edit-deck body matching calculator proportions */}
      <div
        className="relative z-10 w-full select-none"
        style={{
          background: 'linear-gradient(180deg, #22252c 0%, #121419 100%)',
          borderRadius:
            'calc(12 * var(--u)) calc(12 * var(--u)) calc(7 * var(--u)) calc(7 * var(--u))',
          padding: 'calc(12 * var(--u))',
          boxShadow:
            '0 18px 34px rgba(15, 20, 30, 0.24), 0 4px 10px rgba(15, 20, 30, 0.14)',
        }}
      >
        {/* Green-grey Timecode LCD */}
        <div
          className="font-mono-dm flex items-center justify-end w-full tabular-nums"
          style={{
            background: 'linear-gradient(180deg, #C3C8B6 0%, #AEB4A0 100%)',
            height: 'calc(40 * var(--u))',
            padding: '0 calc(10 * var(--u))',
            borderRadius: 'calc(4 * var(--u))',
            boxShadow: 'inset 0 2px 5px rgba(20, 24, 33, 0.28)',
            fontSize: 'calc(21 * var(--u))',
            fontWeight: 500,
            color: '#1b2219',
          }}
        >
          {timecode}
        </div>

        {/* Cream deck keys + tall DRIVE button */}
        <div
          className="grid w-full"
          style={{
            marginTop: 'calc(10 * var(--u))',
            gridTemplateColumns: 'repeat(4, 1fr) 1.45fr',
            gridTemplateRows: 'repeat(3, calc(22 * var(--u)))',
            gap: 'calc(5 * var(--u))',
          }}
        >
          {DECK_KEYS.map((keyLabel) => (
            <div
              key={keyLabel}
              aria-hidden="true"
              className="font-mono-dm flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg, #F4F0E7 0%, #DDD7CA 100%)',
                boxShadow: '0 2px 0 #8d8778',
                borderRadius: 'calc(3 * var(--u))',
                fontSize: 'calc(10.5 * var(--u))',
                fontWeight: 500,
                color: 'var(--ink)',
              }}
            >
              {keyLabel}
            </div>
          ))}

          {hasDriveLink ? (
            <a
              href={work.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${work.title} on Google Drive`}
              className="flex items-center justify-center uppercase no-underline transition-transform duration-150 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D2A65A]"
              style={{
                gridColumn: 5,
                gridRow: '1 / 4',
                background: 'linear-gradient(180deg, #F4F0E7 0%, #DDD7CA 100%)',
                boxShadow: '0 2px 0 #8d8778',
                borderRadius: 'calc(3 * var(--u))',
                fontFamily: "'Archivo', sans-serif",
                fontWeight: 600,
                fontSize: 'calc(11 * var(--u))',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Drive
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onPendingDrive(work)}
              aria-label={`Open ${work.title} on Google Drive`}
              className="flex items-center justify-center uppercase border-0 p-0 cursor-pointer transition-transform duration-150 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D2A65A]"
              style={{
                gridColumn: 5,
                gridRow: '1 / 4',
                background: 'linear-gradient(180deg, #F4F0E7 0%, #DDD7CA 100%)',
                boxShadow: '0 2px 0 #8d8778',
                borderRadius: 'calc(3 * var(--u))',
                fontFamily: "'Archivo', sans-serif",
                fontWeight: 600,
                fontSize: 'calc(11 * var(--u))',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Drive
            </button>
          )}
        </div>

        {/* 5u dark paper slot along bottom edge */}
        <div
          aria-hidden="true"
          style={{
            marginTop: 'calc(10 * var(--u))',
            height: 'calc(5 * var(--u))',
            backgroundColor: '#07090d',
            borderRadius: 'calc(2 * var(--u))',
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.85)',
          }}
        />
      </div>

      {/* Clickable GIF reel strip emerging from slot */}
      <div
        className="relative z-0"
        style={{
          width: 'calc(100% - 28 * var(--u))',
          marginTop: 'calc(-14 * var(--u))',
          filter: 'drop-shadow(0 8px 14px rgba(20, 24, 33, 0.1))',
        }}
      >
        {hasDriveLink ? (
          <a
            href={work.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${work.title} video in Google Drive`}
            className="block w-full no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141821]"
          >
            {stripInner}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onPendingDrive(work)}
            aria-label={`Open ${work.title} video in Google Drive`}
            className="block w-full text-left bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141821]"
          >
            {stripInner}
          </button>
        )}
      </div>

      {isPendingSelected && !hasDriveLink && (
        <p
          role="status"
          className="font-mono-dm text-center m-0"
          style={{
            marginTop: 'calc(10 * var(--u))',
            fontSize: 'calc(11.5 * var(--u))',
            color: 'var(--mid)',
          }}
        >
          Drive link ready to connect for {work.title}.
        </p>
      )}
    </div>
  );
}

export function WorkReelsSection({
  sectionRef,
  worksTop,
  printDistance,
  viewportHeight,
  scrollY,
  isTablet,
  isMobile,
  onBookNow,
}: WorkReelsSectionProps) {
  const [pendingWorkId, setPendingWorkId] = useState<string | null>(null);

  const trackStyle = isMobile
    ? undefined
    : { height: `${viewportHeight + printDistance}px` };

  const innerPadding = isMobile
    ? 'calc(90 * var(--u)) calc(20 * var(--u)) 0'
    : isTablet
      ? 'calc(150 * var(--u)) calc(44 * var(--u)) 0'
      : 'calc(118 * var(--u)) calc(44 * var(--u)) 0';

  return (
    <section
      id="works"
      ref={sectionRef}
      aria-labelledby="works-heading"
      className="relative w-full"
      style={trackStyle}
    >
      <div
        className={isMobile ? 'relative w-full' : 'sticky top-0 w-full'}
        style={{ padding: innerPadding }}
      >
        <div
          className={
            isMobile
              ? 'flex flex-col items-start gap-[calc(20*var(--u))]'
              : 'flex items-center justify-between gap-[calc(24*var(--u))]'
          }
        >
          <h2
            id="works-heading"
            className={`font-display font-black m-0 ${
              isMobile ? '' : 'whitespace-nowrap'
            }`}
            style={{
              fontSize: isMobile
                ? 'calc(40 * var(--u))'
                : isTablet
                  ? 'calc(54 * var(--u))'
                  : 'calc(66 * var(--u))',
              lineHeight: 0.95,
              color: 'var(--ink)',
            }}
          >
            See my works.
          </h2>

          <button
            type="button"
            onClick={onBookNow}
            className="hs-btn hs-btn-ink"
          >
            Book now
          </button>
        </div>

        <div
          className="grid justify-items-center items-start"
          style={{
            marginTop: 'calc(44 * var(--u))',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: isMobile ? 'calc(40 * var(--u))' : 'calc(20 * var(--u))',
          }}
        >
          {WORK_REELS.map((work) => (
            <WorkDeckCard
              key={work.id}
              work={work}
              worksTop={worksTop}
              printDistance={printDistance}
              viewportHeight={viewportHeight}
              scrollY={scrollY}
              isTablet={isTablet}
              isMobile={isMobile}
              isPendingSelected={pendingWorkId === work.id}
              onPendingDrive={(w) => setPendingWorkId(w.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
