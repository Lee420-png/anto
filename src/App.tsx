import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { clamp, DRIVE_ARCHIVE_URL, easeOutQuart } from './constants';
import { ConnectSection } from './components/ConnectSection';
import { HeroWalkIn } from './components/HeroWalkIn';
import { Navbar, NavTarget } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { StorySection } from './components/StorySection';
import { WorkReelsSection } from './components/WorkReelsSection';

interface LayoutMetrics {
  vw: number;
  vh: number;
  unitPx: number;
  walkHeight: number;
  holdHeight: number;
  printDistance: number;
  worksTop: number;
  isTablet: boolean;
  isMobile: boolean;
}

function getBreakpointFlags(vw: number) {
  const isMobile = vw <= 767;
  const isTablet = !isMobile && vw <= 1023;
  const unitPx = isMobile ? vw / 420 : isTablet ? vw / 1000 : vw / 1440;
  return { isMobile, isTablet, unitPx };
}

export default function App() {
  const sheetRef = useRef<HTMLDivElement>(null);
  const worksRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [scrollY, setScrollY] = useState(0);
  const [navLight, setNavLight] = useState(false);

  const [metrics, setMetrics] = useState<LayoutMetrics>(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const { isMobile, isTablet, unitPx } = getBreakpointFlags(vw);
    return {
      vw,
      vh,
      unitPx,
      walkHeight: 1.2 * vh,
      holdHeight: 0.35 * vh,
      printDistance: 0.75 * vh,
      worksTop: 0,
      isTablet,
      isMobile,
    };
  });

  const lastSizeRef = useRef<{ vw: number; vh: number }>({
    vw: metrics.vw,
    vh: metrics.vh,
  });

  const recomputeLayout = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { isMobile, isTablet, unitPx } = getBreakpointFlags(vw);
    const walkHeight = 1.2 * vh;
    const holdHeight = 0.35 * vh;
    const printDistance = 0.75 * vh;

    const worksEl = worksRef.current;
    const worksTop = worksEl
      ? worksEl.getBoundingClientRect().top + window.scrollY
      : 0;

    setMetrics({
      vw,
      vh,
      unitPx,
      walkHeight,
      holdHeight,
      printDistance,
      worksTop,
      isTablet,
      isMobile,
    });
  }, []);

  // Force manual scroll restoration and start at the top
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Lenis smooth scrolling + own rAF loop
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    const updateScrollState = (y: number) => {
      setScrollY(y);
      const sheetEl = sheetRef.current;
      if (sheetEl) {
        const sheetTop = sheetEl.getBoundingClientRect().top;
        setNavLight(sheetTop <= 40);
      }
    };

    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      updateScrollState(scroll);
    });

    const onNativeScroll = () => {
      updateScrollState(window.scrollY);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Recompute layout on significant resize and after fonts load
  useEffect(() => {
    recomputeLayout();

    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const widthChanged = vw !== lastSizeRef.current.vw;
      const heightChangedSignificantly =
        Math.abs(vh - lastSizeRef.current.vh) > 120;

      if (widthChanged || heightChangedSignificantly) {
        lastSizeRef.current = { vw, vh };
        recomputeLayout();
      }
    };

    window.addEventListener('resize', onResize);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        recomputeLayout();
      });
    }

    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, [recomputeLayout]);

  const handleMenuOpenChange = useCallback((open: boolean) => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (open) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, []);

  const handleNavigate = useCallback(
    (target: NavTarget) => {
      const lenis = lenisRef.current;
      let destY = 0;

      if (target === 'top') {
        destY = 0;
      } else if (target === 'story' && sheetRef.current) {
        destY = sheetRef.current.getBoundingClientRect().top + window.scrollY;
      } else if (target === 'craft') {
        const craftEl = document.getElementById('craft');
        if (craftEl) {
          destY = craftEl.getBoundingClientRect().top + window.scrollY;
        }
      } else if (target === 'works' && worksRef.current) {
        const currentWorksTop =
          worksRef.current.getBoundingClientRect().top + window.scrollY;
        destY = metrics.isMobile
          ? currentWorksTop
          : currentWorksTop + metrics.printDistance;
      } else if (target === 'connect') {
        const connectEl = document.getElementById('connect');
        if (connectEl) {
          destY = connectEl.getBoundingClientRect().top + window.scrollY;
        }
      }

      if (lenis) {
        lenis.start();
        lenis.scrollTo(destY, {
          duration: 2.2,
          easing: easeOutQuart,
        });
      } else {
        window.scrollTo({ top: destY, behavior: 'smooth' });
      }
    },
    [metrics.isMobile, metrics.printDistance]
  );

  const walkProgress = clamp(
    scrollY / Math.max(1, metrics.walkHeight),
    0,
    1
  );

  return (
    <div className="relative w-full min-h-screen">
      <Navbar
        walkProgress={walkProgress}
        isLight={navLight}
        isMobile={metrics.isMobile}
        onNavigate={handleNavigate}
        onMenuOpenChange={handleMenuOpenChange}
      />

      <main>
        <HeroWalkIn
          walkHeight={metrics.walkHeight}
          holdHeight={metrics.holdHeight}
          viewportHeight={metrics.vh}
          scrollY={scrollY}
          walkProgress={walkProgress}
          isMobile={metrics.isMobile}
          onNavigate={handleNavigate}
        />

        <div
          ref={sheetRef}
          className="relative z-10 w-full"
          style={{
            backgroundColor: 'var(--bone)',
            marginTop: `-${metrics.vh}px`,
          }}
        >
          <StorySection
            isTablet={metrics.isTablet}
            isMobile={metrics.isMobile}
            onNavigate={handleNavigate}
          />

          <ServicesSection
            viewportHeight={metrics.vh}
            unitPx={metrics.unitPx}
            scrollY={scrollY}
            isTablet={metrics.isTablet}
            isMobile={metrics.isMobile}
          />

          <WorkReelsSection
            sectionRef={worksRef}
            worksTop={metrics.worksTop}
            printDistance={metrics.printDistance}
            viewportHeight={metrics.vh}
            scrollY={scrollY}
            isTablet={metrics.isTablet}
            isMobile={metrics.isMobile}
            onBookNow={() => handleNavigate('connect')}
          />

          <div
            className="flex justify-center w-full"
            style={{
              padding: metrics.isMobile
                ? 'calc(48 * var(--u)) 0 calc(72 * var(--u))'
                : 'calc(36 * var(--u)) 0 calc(84 * var(--u))',
            }}
          >
            <a
              href={DRIVE_ARCHIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hs-btn hs-btn-ink no-underline"
            >
              View more
            </a>
          </div>

          <ConnectSection
            isTablet={metrics.isTablet}
            isMobile={metrics.isMobile}
            onNavigate={handleNavigate}
          />
        </div>
      </main>
    </div>
  );
}
