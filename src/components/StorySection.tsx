import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../constants';
import { RevealBlock } from './RevealBlock';
import type { NavTarget } from './Navbar';

interface StorySectionProps {
  isTablet: boolean;
  isMobile: boolean;
  onNavigate: (target: NavTarget) => void;
}

export function StorySection({
  isTablet,
  isMobile,
  onNavigate,
}: StorySectionProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardOnScreen, setCardOnScreen] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setCardOnScreen(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const gridStyle = isMobile
    ? {
        gridTemplateColumns: '1fr',
        gap: 'calc(40 * var(--u))',
        padding: 'calc(110 * var(--u)) calc(20 * var(--u)) 0',
      }
    : isTablet
      ? {
          gridTemplateColumns: '1fr 1fr',
          gap: 'calc(56 * var(--u))',
          padding:
            'calc(170 * var(--u)) calc(34 * var(--u)) 0 calc(44 * var(--u))',
        }
      : {
          gridTemplateColumns: 'calc(560 * var(--u)) 1fr',
          gap: 'calc(96 * var(--u))',
          padding:
            'calc(150 * var(--u)) calc(34 * var(--u)) 0 calc(66 * var(--u))',
        };

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="grid items-start"
      style={gridStyle}
    >
      <div className="flex flex-col items-start">
        <RevealBlock delay={0}>
          <span
            className="font-serif-italic block"
            style={{
              fontSize: isMobile
                ? 'calc(28 * var(--u))'
                : 'calc(32 * var(--u))',
              lineHeight: 1.05,
              color: 'var(--ink)',
            }}
          >
            My story
          </span>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <h2
            id="story-heading"
            className="font-display font-black"
            style={{
              fontSize: isMobile
                ? 'calc(52 * var(--u))'
                : isTablet
                  ? 'calc(74 * var(--u))'
                  : 'calc(86 * var(--u))',
              lineHeight: 0.9,
              letterSpacing: '-0.01em',
              color: 'var(--ink)',
              marginTop: 'calc(40 * var(--u))',
              marginBottom: 'calc(36 * var(--u))',
            }}
          >
            10 years,
            <br />
            cut to
            <br />
            frame.
          </h2>
        </RevealBlock>

        <RevealBlock delay={0.16}>
          <p
            className="font-body m-0"
            style={{
              fontSize: isMobile
                ? 'calc(17 * var(--u))'
                : 'calc(19 * var(--u))',
              lineHeight: 1.5,
              maxWidth: 'calc(500 * var(--u))',
              color: 'var(--body-text)',
            }}
          >
            Since 2016, Anto Studios has shaped stories frame by frame —
            razor-sharp commercial cuts, rhythmic music films and patient
            documentary pacing. Built on timing, tone and quiet precision, the
            craft stays simple: every frame earns its place.
          </p>
        </RevealBlock>

        <RevealBlock delay={0.24}>
          <button
            type="button"
            onClick={() => onNavigate('connect')}
            className="hs-btn hs-btn-ink"
            style={{ marginTop: 'calc(40 * var(--u))' }}
          >
            Book now
          </button>
        </RevealBlock>
      </div>

      <div
        ref={cardRef}
        className="relative w-full overflow-hidden bg-[#141821]"
        style={{ aspectRatio: '1532 / 1248' }}
      >
        <img
          src={ASSETS.storyDesk}
          alt="Anto Studios editing and grading a film timeline at a walnut console"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover block"
          style={{
            transform: cardOnScreen ? 'scale(1.03)' : 'scale(1)',
            transition: 'transform 6s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>
    </section>
  );
}
