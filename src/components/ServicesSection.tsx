import { useRef } from 'react';
import { clamp, easeOutCubic, SERVICES } from '../constants';

interface ServicesSectionProps {
  viewportHeight: number;
  unitPx: number;
  scrollY: number;
  isTablet: boolean;
  isMobile: boolean;
}

export function ServicesSection({
  viewportHeight,
  unitPx,
  scrollY: _scrollY,
  isTablet,
  isMobile,
}: ServicesSectionProps) {
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const gridStyle = isMobile
    ? {
        gridTemplateColumns: 'repeat(2, 1fr)',
        columnGap: 'calc(10 * var(--u))',
        rowGap: 'calc(28 * var(--u))',
        padding: 'calc(64 * var(--u)) calc(20 * var(--u)) 0',
      }
    : isTablet
      ? {
          gridTemplateColumns: 'repeat(2, 1fr)',
          columnGap: 'calc(16 * var(--u))',
          rowGap: 'calc(30 * var(--u))',
          padding: 'calc(90 * var(--u)) calc(29 * var(--u)) 0',
        }
      : {
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'calc(10 * var(--u))',
          padding: 'calc(72 * var(--u)) calc(29 * var(--u)) 0',
        };

  return (
    <section
      id="craft"
      aria-label="Editing specialties and selected work"
      className="grid items-start"
      style={gridStyle}
    >
      {SERVICES.map((service, index) => {
        const slotEl = slotRefs.current[index];
        const rect = slotEl?.getBoundingClientRect();
        const cardTop = rect ? rect.top : viewportHeight + 200;
        const cardHeight = rect ? rect.height : 360 * unitPx;

        const stagger =
          isMobile || isTablet ? (index % 2) * 0.08 : index * 0.07;
        const q = easeOutCubic(
          clamp(
            (viewportHeight - cardTop) / (0.6 * viewportHeight) - stagger,
            0,
            1
          )
        );
        const riseY = (1 - q) * 160 * unitPx;

        const k = clamp(
          (viewportHeight - cardTop) / (viewportHeight + cardHeight),
          0,
          1
        );
        const parallaxY = (0.5 - k) * 0.1 * cardHeight;

        return (
          <div
            key={service.title}
            ref={(el) => {
              slotRefs.current[index] = el;
            }}
            className="w-full"
          >
            <article
              style={{
                transform: `translate3d(0, ${riseY}px, 0)`,
                willChange: 'transform',
              }}
            >
              <div
                className="relative w-full overflow-hidden bg-[#1b2029]"
                style={{ aspectRatio: '268 / 318' }}
              >
                <img
                  src={service.image}
                  alt={service.alt}
                  referrerPolicy="no-referrer"
                  className="block w-full object-cover select-none"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '50%',
                    aspectRatio: '4 / 5',
                    transform: `translate3d(0, calc(-50% + ${parallaxY}px), 0) scale(1.14)`,
                    willChange: 'transform',
                  }}
                />
              </div>

              <h3
                className="font-display font-black m-0"
                style={{
                  fontSize: isMobile
                    ? 'calc(15 * var(--u))'
                    : isTablet
                      ? 'calc(28 * var(--u))'
                      : 'calc(22 * var(--u))',
                  lineHeight: 1.05,
                  color: 'var(--ink)',
                  marginTop: isMobile
                    ? 'calc(14 * var(--u))'
                    : 'calc(24 * var(--u))',
                }}
              >
                {service.title}
              </h3>
              <p
                className="font-body m-0"
                style={{
                  fontSize: isMobile
                    ? 'calc(13.5 * var(--u))'
                    : isTablet
                      ? 'calc(18 * var(--u))'
                      : 'calc(15 * var(--u))',
                  lineHeight: 1.4,
                  color: 'var(--card-caption)',
                  marginTop: 'calc(6 * var(--u))',
                }}
              >
                {service.caption}
              </p>
            </article>
          </div>
        );
      })}
    </section>
  );
}
