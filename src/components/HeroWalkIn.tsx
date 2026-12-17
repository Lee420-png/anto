import { useEffect, useRef, useState } from 'react';
import { ASSETS, clamp, easeOutCubic } from '../constants';
import type { NavTarget } from './Navbar';

interface HeroWalkInProps {
  walkHeight: number;
  holdHeight: number;
  viewportHeight: number;
  scrollY: number;
  walkProgress: number;
  isMobile: boolean;
  onNavigate: (target: NavTarget) => void;
}

function drawDollyFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  progress: number,
  isMobile: boolean,
  ambientPhase: number
) {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  if (!srcW || !srcH) return;

  const eased = 0.35 * progress + 0.65 * easeOutCubic(progress);
  const dollyScale = 1 + 0.62 * eased + ambientPhase * 0.018;
  const baseCover = Math.max(canvasW / srcW, canvasH / srcH);
  const scale = baseCover * dollyScale;

  const drawW = srcW * scale;
  const drawH = srcH * scale;

  // Focus point shifts subtly toward the editing console and editor
  const anchorX = isMobile ? 0.5 + 0.04 * eased : 0.5 + 0.02 * eased;
  const anchorY = 0.5 - 0.02 * eased;

  const dx = (canvasW - drawW) * anchorX;
  const dy = (canvasH - drawH) * anchorY;

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Subtle warm cinema-lamp glow lift as camera arrives at the console
  if (eased > 0.4) {
    const glowAlpha = ((eased - 0.4) / 0.6) * (0.08 + ambientPhase * 0.04);
    const grad = ctx.createRadialGradient(
      canvasW * anchorX,
      canvasH * 0.44,
      canvasW * 0.02,
      canvasW * anchorX,
      canvasH * 0.44,
      canvasW * 0.55
    );
    grad.addColorStop(0, `rgba(210, 166, 90, ${glowAlpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(15, 20, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }
}

export function HeroWalkIn({
  walkHeight,
  holdHeight,
  viewportHeight,
  scrollY,
  walkProgress,
  isMobile,
  onNavigate,
}: HeroWalkInProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const suiteImgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const trackHeight = walkHeight + holdHeight + 2 * viewportHeight;
  const atSuite =
    walkProgress >= 0.995 && scrollY < walkHeight + holdHeight + viewportHeight;
  const cueOpacity = clamp(1 - walkProgress / 0.06, 0, 1);

  useEffect(() => {
    const img = new Image();
    img.src = ASSETS.heroSuite;
    img.onload = () => {
      suiteImgRef.current = img;
      setImgLoaded(true);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  // Draw scroll-driven dolly push-in + subtle ambient pulse when parked at the console
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = suiteImgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!atSuite || prefersReducedMotion) {
      drawDollyFrame(ctx, img, canvas.width, canvas.height, walkProgress, isMobile, 0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const ambientPhase = 0.5 + 0.5 * Math.sin((elapsed * Math.PI * 2) / 5.0);
      drawDollyFrame(
        ctx,
        img,
        canvas.width,
        canvas.height,
        walkProgress,
        isMobile,
        ambientPhase
      );
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [walkProgress, isMobile, imgLoaded, atSuite, viewportHeight]);

  return (
    <section
      id="top"
      aria-label="Anto Studios editing suite entrance"
      className="relative w-full"
      style={{ height: `${trackHeight}px`, backgroundColor: 'var(--dark)' }}
    >
      <div
        className="sticky top-0 w-full h-screen overflow-hidden"
        style={{ backgroundColor: 'var(--dark)' }}
      >
        <img
          src={ASSETS.heroSuite}
          alt="Dark walnut post-production video editing suite with glowing reference monitors"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            objectPosition: '50% 50%',
          }}
        />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none"
          style={{ opacity: imgLoaded ? 1 : 0 }}
        />

        {/* Bottom scrim gradient at the console */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-0 pointer-events-none"
          style={{
            height: '46%',
            background:
              'linear-gradient(to top, rgba(10, 12, 18, 0.82) 0%, transparent 100%)',
            opacity: atSuite ? 1 : 0,
            transition: 'opacity 0.6s ease',
          }}
        />

        {/* Scroll cue */}
        <div
          className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center text-center pointer-events-none select-none"
          style={{
            bottom: isMobile ? 'calc(30 * var(--u))' : 'calc(34 * var(--u))',
            opacity: cueOpacity,
            visibility: walkProgress >= 0.06 ? 'hidden' : 'visible',
            gap: 'calc(10 * var(--u))',
          }}
        >
          <span
            className="hs-load-reveal font-display font-bold whitespace-nowrap"
            style={{
              animationDelay: '0.24s',
              fontSize: isMobile
                ? 'calc(14 * var(--u))'
                : 'calc(16 * var(--u))',
              letterSpacing: '0.06em',
              color: 'var(--bone)',
            }}
          >
            Scroll to step inside
          </span>
          <div
            className="hs-load-reveal"
            style={{ animationDelay: '0.45s' }}
            aria-hidden="true"
          >
            <svg
              className="hs-chevron-nudge block"
              viewBox="0 0 28 14"
              fill="none"
              style={{
                width: 'calc(28 * var(--u))',
                height: 'calc(14 * var(--u))',
              }}
            >
              <path
                d="M2 2L14 12L26 2"
                stroke="#F1EEE8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Payoff line and action buttons at the editing console */}
        <div
          className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center text-center w-full px-4"
          style={{
            bottom: isMobile ? 'calc(40 * var(--u))' : 'calc(64 * var(--u))',
            gap: 'calc(26 * var(--u))',
            pointerEvents: atSuite ? 'auto' : 'none',
          }}
        >
          <p
            className="font-serif-italic m-0"
            style={{
              fontSize: isMobile
                ? 'calc(40 * var(--u))'
                : 'calc(52 * var(--u))',
              lineHeight: 1,
              letterSpacing: '-0.005em',
              color: 'var(--bone)',
              opacity: atSuite ? 1 : 0,
              transform: atSuite
                ? 'translateY(0)'
                : 'translateY(calc(18 * var(--u)))',
              transition:
                'opacity 0.45s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            Your timeline is ready.
          </p>

          <div
            className={
              isMobile
                ? 'grid grid-cols-2 w-full max-w-[calc(380*var(--u))]'
                : 'flex items-center justify-center'
            }
            style={{
              gap: isMobile ? 'calc(8 * var(--u))' : 'calc(12 * var(--u))',
              opacity: atSuite ? 1 : 0,
              transform: atSuite
                ? 'translateY(0)'
                : 'translateY(calc(18 * var(--u)))',
              transition:
                'opacity 0.45s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: atSuite ? '0.08s' : '0s',
            }}
          >
            <button
              type="button"
              onClick={() => onNavigate('connect')}
              className={`hs-btn hs-btn-brass ${isMobile ? 'col-span-2 w-full' : ''}`}
            >
              Book now
            </button>
            <button
              type="button"
              onClick={() => onNavigate('works')}
              className={`hs-btn hs-btn-ghost ${isMobile ? 'w-full' : ''}`}
            >
              See works
            </button>
            <button
              type="button"
              onClick={() => onNavigate('story')}
              className={`hs-btn hs-btn-ghost ${isMobile ? 'w-full' : ''}`}
            >
              My story
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
