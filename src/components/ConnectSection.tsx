import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavTarget } from './Navbar';

interface ConnectSectionProps {
  isTablet: boolean;
  isMobile: boolean;
  onNavigate: (target: NavTarget) => void;
}

type GameStatus = 'idle' | 'playing' | 'gameover';

interface Obstacle {
  x: number;
  width: number;
  height: number;
  kind: 'slate' | 'reelStack';
  passed: boolean;
}

interface Collectible {
  x: number;
  yOffset: number;
  collected: boolean;
}

const EMAIL_ADDRESS = 'hello@antostudios.com';
const BEST_SCORE_KEY = 'anto_studios_cut_best_score';

export function ConnectSection({
  isTablet,
  isMobile,
  onNavigate,
}: ConnectSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const stateRef = useRef({
    status: 'idle' as GameStatus,
    scrollX: 0,
    speed: 320,
    playerY: 0,
    playerVy: 0,
    grounded: true,
    wheelAngle: 0,
    score: 0,
    distanceAcc: 0,
    obstacles: [] as Obstacle[],
    collectibles: [] as Collectible[],
    spawnTimer: 1.1,
    width: 1200,
    height: 360,
  });

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(EMAIL_ADDRESS).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2600);
  }, []);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.status = 'playing';
    s.speed = isMobile ? 270 : 340;
    s.playerY = 0;
    s.playerVy = 0;
    s.grounded = true;
    s.score = 0;
    s.distanceAcc = 0;
    s.obstacles = [];
    s.collectibles = [];
    s.spawnTimer = 0.9;
    setScore(0);
    setGameStatus('playing');
    containerRef.current?.focus({ preventScroll: true });
  }, [isMobile]);

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (s.status !== 'playing') return;
    if (s.grounded) {
      s.playerVy = 590;
      s.grounded = false;
    }
  }, []);

  // Keyboard controls (Space / ArrowUp) while game is active or focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        const activeInside =
          containerRef.current?.contains(document.activeElement) ?? false;
        if (stateRef.current.status === 'playing') {
          e.preventDefault();
          jump();
        } else if (activeInside) {
          e.preventDefault();
          startGame();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [jump, startGame]);

  // Canvas resize sync
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const sync = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      stateRef.current.width = w;
      stateRef.current.height = h;
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(container);
    return () => ro.disconnect();
  }, [isMobile, isTablet]);

  // Main game & sepia colonnade panorama render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const drawBackdrop = (w: number, h: number, scrollX: number) => {
      // Warm sepia parchment sky/wall gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#EBE4D6');
      bgGrad.addColorStop(0.65, '#DED5C2');
      bgGrad.addColorStop(1, '#CFC3AC');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const groundY = h - Math.max(36, h * 0.14);
      const archWidth = Math.max(135, Math.min(210, w * 0.155));
      const archTop = h * 0.08;
      const springY = h * 0.42;
      const offset = ((scrollX * 0.55) % archWidth + archWidth) % archWidth;

      // Repeating etched classical arches & studio greenery silhouettes
      const count = Math.ceil(w / archWidth) + 2;
      for (let i = -1; i < count; i++) {
        const ax = i * archWidth - offset;
        const cx = ax + archWidth * 0.5;
        const radius = archWidth * 0.36;

        // Soft landscape tree / cypress silhouette inside arch
        ctx.save();
        ctx.fillStyle = 'rgba(138, 121, 95, 0.22)';
        ctx.beginPath();
        ctx.arc(cx - radius * 0.25, groundY - h * 0.22, radius * 0.55, 0, Math.PI * 2);
        ctx.arc(cx + radius * 0.28, groundY - h * 0.16, radius * 0.45, 0, Math.PI * 2);
        ctx.arc(cx, groundY - h * 0.34, radius * 0.48, 0, Math.PI * 2);
        ctx.fill();

        // Horizon mist inside arch
        ctx.fillStyle = 'rgba(245, 241, 232, 0.35)';
        ctx.fillRect(cx - radius, archTop, radius * 2, groundY - archTop);
        ctx.restore();

        // Archway frame & spandrel
        ctx.save();
        ctx.strokeStyle = 'rgba(124, 108, 84, 0.38)';
        ctx.fillStyle = 'rgba(218, 208, 189, 0.42)';
        ctx.lineWidth = 1.5;

        // Left & right pilaster columns
        const colW = archWidth * 0.14;
        ctx.fillRect(ax, archTop, colW, groundY - archTop);
        ctx.strokeRect(ax, archTop, colW, groundY - archTop);

        // Inner arch curve
        ctx.beginPath();
        ctx.arc(cx, springY, radius, Math.PI, 0, false);
        ctx.lineTo(cx + radius, groundY);
        ctx.moveTo(cx - radius, springY);
        ctx.lineTo(cx - radius, groundY);
        ctx.stroke();

        // Outer molding ring
        ctx.strokeStyle = 'rgba(124, 108, 84, 0.22)';
        ctx.beginPath();
        ctx.arc(cx, springY, radius + 7, Math.PI, 0, false);
        ctx.stroke();

        // Capital detail
        ctx.fillStyle = 'rgba(164, 146, 118, 0.32)';
        ctx.fillRect(ax - 3, springY - 6, colW + 6, 8);
        ctx.fillRect(ax - 2, archTop, colW + 4, 10);
        ctx.restore();
      }

      // 35mm film-strip timeline floor
      const trackH = h - groundY;
      ctx.fillStyle = '#C4B69C';
      ctx.fillRect(0, groundY, w, trackH);

      ctx.strokeStyle = 'rgba(84, 72, 54, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Scrolling film sprockets along the floor
      const sprocketStep = 34;
      const sOff = ((scrollX % sprocketStep) + sprocketStep) % sprocketStep;
      ctx.fillStyle = 'rgba(241, 238, 232, 0.55)';
      for (let sx = -sprocketStep; sx < w + sprocketStep; sx += sprocketStep) {
        ctx.fillRect(sx - sOff, groundY + trackH * 0.38, 14, Math.max(6, trackH * 0.26));
      }

      return groundY;
    };

    const drawSkater = (
      x: number,
      groundY: number,
      playerY: number,
      wheelAngle: number,
      scaleUnit: number
    ) => {
      const y = groundY - playerY;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scaleUnit, scaleUnit);

      // Ground shadow shrinks as player jumps
      const shadowScale = Math.max(0.35, 1 - playerY / 160);
      ctx.save();
      ctx.translate(0, playerY);
      ctx.fillStyle = `rgba(20, 24, 33, ${(0.2 * shadowScale).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, 26 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Skateboard / Cinema Dolly deck
      ctx.fillStyle = '#3B352D';
      ctx.beginPath();
      ctx.roundRect(-24, -10, 48, 5, 2.5);
      ctx.fill();

      // Two wheels
      for (const wx of [-14, 14]) {
        ctx.save();
        ctx.translate(wx, -3.5);
        ctx.rotate(wheelAngle);
        ctx.fillStyle = '#141821';
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D2A65A';
        ctx.beginPath();
        ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Sculpted monochrome skater silhouette (inspired by reference figure)
      const bodyGrad = ctx.createLinearGradient(-16, -68, 16, -10);
      bodyGrad.addColorStop(0, '#F5F2EC');
      bodyGrad.addColorStop(0.55, '#CFC9BE');
      bodyGrad.addColorStop(1, '#8E887C');

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#534C42';
      ctx.lineWidth = 1.2;

      // Back leg
      ctx.beginPath();
      ctx.moveTo(-6, -32);
      ctx.lineTo(-16, -20);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-8, -19);
      ctx.lineTo(0, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Front leg
      ctx.beginPath();
      ctx.moveTo(2, -32);
      ctx.lineTo(10, -21);
      ctx.lineTo(11, -10);
      ctx.lineTo(17, -10);
      ctx.lineTo(17, -23);
      ctx.lineTo(7, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Torso leaning forward
      ctx.beginPath();
      ctx.moveTo(-8, -31);
      ctx.lineTo(4, -52);
      ctx.lineTo(14, -48);
      ctx.lineTo(4, -29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Arms balanced for momentum
      ctx.beginPath();
      ctx.moveTo(9, -49);
      ctx.lineTo(24, -41);
      ctx.lineTo(22, -37);
      ctx.lineTo(6, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(3, -49);
      ctx.lineTo(-12, -43);
      ctx.lineTo(-11, -39);
      ctx.lineTo(4, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(10, -59, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    const drawObstacle = (obs: Obstacle, groundY: number) => {
      const topY = groundY - obs.height;
      ctx.save();
      // Slate / clapperboard obstacle in inky dark + brass stripes
      ctx.fillStyle = '#141821';
      ctx.beginPath();
      ctx.roundRect(obs.x, topY, obs.width, obs.height, 4);
      ctx.fill();

      // Clapper top bar with diagonal brass stripes
      ctx.fillStyle = '#B8893A';
      ctx.fillRect(obs.x, topY, obs.width, 9);
      ctx.fillStyle = '#141821';
      for (let sx = 4; sx < obs.width - 4; sx += 11) {
        ctx.beginPath();
        ctx.moveTo(obs.x + sx, topY);
        ctx.lineTo(obs.x + sx + 5, topY);
        ctx.lineTo(obs.x + sx + 2, topY + 9);
        ctx.lineTo(obs.x + sx - 3, topY + 9);
        ctx.closePath();
        ctx.fill();
      }

      // Subtle white timecode bars on slate body
      ctx.fillStyle = 'rgba(241, 238, 232, 0.35)';
      ctx.fillRect(obs.x + 6, topY + 15, obs.width - 12, 2);
      if (obs.height > 34) {
        ctx.fillRect(obs.x + 6, topY + 22, obs.width * 0.55, 2);
      }
      ctx.restore();
    };

    const drawCollectible = (col: Collectible, groundY: number) => {
      if (col.collected) return;
      const cy = groundY - col.yOffset;
      ctx.save();
      ctx.translate(col.x, cy);
      ctx.fillStyle = '#D2A65A';
      ctx.strokeStyle = '#141821';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#141821';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = s.width;
      const h = s.height;
      const scaleUnit = Math.max(0.72, Math.min(1.15, h / 330));
      const skaterX = Math.max(64, w * 0.11);

      if (s.status === 'playing') {
        s.speed = Math.min(580, s.speed + dt * 7.5);
        s.scrollX += s.speed * dt;
        s.wheelAngle += (s.speed * dt) / 5;

        // Jump physics
        if (!s.grounded) {
          s.playerVy -= 1580 * dt;
          s.playerY += s.playerVy * dt;
          if (s.playerY <= 0) {
            s.playerY = 0;
            s.playerVy = 0;
            s.grounded = true;
          }
        }

        // Distance score
        s.distanceAcc += dt * 12;
        if (s.distanceAcc >= 1) {
          const pts = Math.floor(s.distanceAcc);
          s.distanceAcc -= pts;
          s.score += pts;
          setScore(s.score);
        }

        // Spawn obstacles & brass reels
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const tall = Math.random() > 0.55;
          const obsW = tall ? 30 : 38;
          const obsH = tall ? 46 : 32;
          s.obstacles.push({
            x: w + 40,
            width: obsW,
            height: obsH,
            kind: tall ? 'reelStack' : 'slate',
            passed: false,
          });
          if (Math.random() > 0.45) {
            s.collectibles.push({
              x: w + 40 + obsW * 0.5,
              yOffset: obsH + 54,
              collected: false,
            });
          }
          const minGap = Math.max(0.78, 1.38 - (s.speed - 320) / 700);
          s.spawnTimer = minGap + Math.random() * 0.7;
        }

        // Move obstacles & check collisions
        const pBox = {
          left: skaterX - 13 * scaleUnit,
          right: skaterX + 13 * scaleUnit,
          bottom: s.playerY,
          top: s.playerY + 52 * scaleUnit,
        };

        for (const obs of s.obstacles) {
          obs.x -= s.speed * dt;
          const oLeft = obs.x + 4;
          const oRight = obs.x + obs.width - 4;
          const oTop = obs.height - 4;
          if (
            pBox.right > oLeft &&
            pBox.left < oRight &&
            pBox.bottom < oTop
          ) {
            s.status = 'gameover';
            setGameStatus('gameover');
            setBestScore((prev) => {
              const next = Math.max(prev, s.score);
              try {
                localStorage.setItem(BEST_SCORE_KEY, String(next));
              } catch {
                // ignore storage limits
              }
              return next;
            });
            break;
          }
        }

        for (const col of s.collectibles) {
          col.x -= s.speed * dt;
          if (!col.collected) {
            const dx = col.x - skaterX;
            const dy = col.yOffset - (s.playerY + 28 * scaleUnit);
            if (dx * dx + dy * dy < 28 * 28) {
              col.collected = true;
              s.score += 25;
              setScore(s.score);
            }
          }
        }

        s.obstacles = s.obstacles.filter((o) => o.x + o.width > -40);
        s.collectibles = s.collectibles.filter((c) => c.x > -40 && !c.collected);
      } else if (s.status === 'idle' && !prefersReducedMotion) {
        // Gentle idle glide
        s.scrollX += 22 * dt;
        s.wheelAngle += (22 * dt) / 5;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const groundY = drawBackdrop(w, h, s.scrollX);

      for (const col of s.collectibles) {
        drawCollectible(col, groundY);
      }
      for (const obs of s.obstacles) {
        drawObstacle(obs, groundY);
      }

      drawSkater(skaterX, groundY, s.playerY, s.wheelAngle, scaleUnit);
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <footer
      id="connect"
      aria-label="Connect and play"
      className="w-full"
      style={{ backgroundColor: 'var(--bone)' }}
    >
      <div
        className="w-full overflow-hidden"
        style={{
          backgroundColor: '#FAF8F4',
          borderRadius: isMobile
            ? 'calc(24 * var(--u)) calc(24 * var(--u)) 0 0'
            : 'calc(36 * var(--u)) calc(36 * var(--u)) 0 0',
          boxShadow: '0 -8px 32px rgba(20, 24, 33, 0.05)',
        }}
      >
        {/* Top split: headline + two link columns */}
        <div
          className="grid items-start mx-auto"
          style={{
            maxWidth: isMobile ? '100%' : 'calc(1040 * var(--u))',
            padding: isMobile
              ? 'calc(44 * var(--u)) calc(20 * var(--u)) calc(36 * var(--u))'
              : isTablet
                ? 'calc(56 * var(--u)) calc(44 * var(--u)) calc(48 * var(--u))'
                : 'calc(68 * var(--u)) calc(44 * var(--u)) calc(56 * var(--u))',
            gridTemplateColumns: isMobile ? '1fr' : '1.3fr auto',
            gap: isMobile ? 'calc(28 * var(--u))' : 'calc(80 * var(--u))',
          }}
        >
          <div className="flex flex-col items-start">
            <h2
              className="font-body font-semibold m-0"
              style={{
                fontSize: isMobile
                  ? 'calc(26 * var(--u))'
                  : isTablet
                    ? 'calc(28 * var(--u))'
                    : 'calc(30 * var(--u))',
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
                color: 'var(--ink)',
              }}
            >
              Let&apos;s get connected
            </h2>
            <p
              className="font-body m-0"
              style={{
                marginTop: 'calc(12 * var(--u))',
                maxWidth: 'calc(370 * var(--u))',
                fontSize: isMobile
                  ? 'calc(15 * var(--u))'
                  : 'calc(16 * var(--u))',
                lineHeight: 1.45,
                color: '#68706B',
              }}
            >
              Skate the splices down the archive hallway and hit me up with your
              high score!
            </p>
            {copiedEmail && (
              <p
                role="status"
                className="font-mono-dm m-0"
                style={{
                  marginTop: 'calc(10 * var(--u))',
                  fontSize: isMobile
                    ? 'calc(12 * var(--u))'
                    : 'calc(13 * var(--u))',
                  color: 'var(--brass)',
                }}
              >
                Copied {EMAIL_ADDRESS}
              </p>
            )}
          </div>

          <div
            className="grid grid-cols-2"
            style={{
              gap: isMobile ? 'calc(32 * var(--u))' : 'calc(56 * var(--u))',
            }}
          >
            <div className="flex flex-col items-start gap-[calc(14*var(--u))]">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body no-underline text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                X
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body no-underline text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                LinkedIn
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body no-underline text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Instagram
              </a>
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                onClick={() => handleCopyEmail()}
                className="font-body no-underline text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Email
              </a>
            </div>

            <div className="flex flex-col items-start gap-[calc(14*var(--u))]">
              <button
                type="button"
                onClick={() => onNavigate('craft')}
                className="font-body bg-transparent border-0 p-0 cursor-pointer text-left text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Craft
              </button>
              <button
                type="button"
                onClick={() => onNavigate('works')}
                className="font-body bg-transparent border-0 p-0 cursor-pointer text-left text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Works
              </button>
              <button
                type="button"
                onClick={() => onNavigate('story')}
                className="font-body bg-transparent border-0 p-0 cursor-pointer text-left text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Story
              </button>
              <button
                type="button"
                onClick={() => onNavigate('top')}
                className="font-body bg-transparent border-0 p-0 cursor-pointer text-left text-[#8C8F94] hover:text-[#141821] transition-colors"
                style={{
                  fontSize: isMobile
                    ? 'calc(14.5 * var(--u))'
                    : 'calc(15.5 * var(--u))',
                }}
              >
                Suite
              </button>
            </div>
          </div>
        </div>

        {/* Bottom playable sepia-hallway runner strip */}
        <div
          ref={containerRef}
          tabIndex={0}
          role="application"
          aria-label="Timeline hallway endless runner mini-game. Press Space or click to jump."
          onClick={() => {
            if (gameStatus === 'playing') {
              jump();
            }
          }}
          className="relative w-full select-none outline-none cursor-pointer"
          style={{
            height: isMobile ? 'calc(240 * var(--u))' : 'calc(340 * var(--u))',
            backgroundColor: '#DED5C2',
          }}
        >
          <canvas
            ref={canvasRef}
            className="block w-full h-full"
          />

          {/* Top-right Score HUD */}
          <div
            className="font-body absolute flex items-center gap-[calc(10*var(--u))] tabular-nums pointer-events-none"
            style={{
              top: isMobile ? 'calc(14 * var(--u))' : 'calc(18 * var(--u))',
              right: isMobile ? 'calc(14 * var(--u))' : 'calc(22 * var(--u))',
              padding: 'calc(7 * var(--u)) calc(14 * var(--u))',
              borderRadius: '999px',
              backgroundColor: 'rgba(40, 36, 30, 0.72)',
              color: '#FAF8F4',
              fontSize: isMobile
                ? 'calc(12.5 * var(--u))'
                : 'calc(13.5 * var(--u))',
            }}
          >
            <span>Score: {score}</span>
            {bestScore > 0 && (
              <span style={{ opacity: 0.75 }}>· Best: {bestScore}</span>
            )}
          </div>

          {/* Center Play / Game Over controls */}
          {gameStatus !== 'playing' && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(10*var(--u))]"
              onClick={(e) => e.stopPropagation()}
            >
              {gameStatus === 'gameover' && (
                <div
                  className="font-mono-dm px-[calc(12*var(--u))] py-[calc(4*var(--u))] rounded-full"
                  style={{
                    backgroundColor: 'rgba(250, 248, 244, 0.88)',
                    color: 'var(--ink)',
                    fontSize: isMobile
                      ? 'calc(12 * var(--u))'
                      : 'calc(13 * var(--u))',
                  }}
                >
                  Cut! Score {score}
                </div>
              )}

              <button
                type="button"
                onClick={startGame}
                className="font-body font-medium flex items-center justify-center gap-[calc(8*var(--u))] border-0 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141821]"
                style={{
                  backgroundColor: '#141821',
                  color: '#FAF8F4',
                  padding: isMobile
                    ? 'calc(10 * var(--u)) calc(18 * var(--u))'
                    : 'calc(12 * var(--u)) calc(24 * var(--u))',
                  borderRadius: '999px',
                  fontSize: isMobile
                    ? 'calc(13.5 * var(--u))'
                    : 'calc(15 * var(--u))',
                  boxShadow: '0 8px 20px rgba(20, 24, 33, 0.2)',
                }}
              >
                <span aria-hidden="true" style={{ fontSize: '0.85em' }}>
                  ▶
                </span>
                <span>{gameStatus === 'gameover' ? 'Play again' : 'Play'}</span>
              </button>
            </div>
          )}

          {/* Subtle keyboard hint while playing */}
          {gameStatus === 'playing' && (
            <div
              className="font-mono-dm absolute pointer-events-none"
              style={{
                bottom: 'calc(10 * var(--u))',
                right: isMobile
                  ? 'calc(14 * var(--u))'
                  : 'calc(22 * var(--u))',
                fontSize: isMobile
                  ? 'calc(10.5 * var(--u))'
                  : 'calc(11.5 * var(--u))',
                color: 'rgba(20, 24, 33, 0.65)',
              }}
            >
              Space / Tap to jump
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
