import { useEffect, useState } from 'react';
import { clamp } from '../constants';

export type NavTarget = 'top' | 'story' | 'craft' | 'works' | 'connect';

interface NavbarProps {
  walkProgress: number;
  isLight: boolean;
  isMobile: boolean;
  onNavigate: (target: NavTarget) => void;
  onMenuOpenChange: (open: boolean) => void;
}

const MENU_ITEMS: { label: string; target: NavTarget }[] = [
  { label: 'Story', target: 'story' },
  { label: 'Craft', target: 'craft' },
  { label: 'Works', target: 'works' },
];

export function Navbar({
  walkProgress,
  isLight,
  isMobile,
  onNavigate,
  onMenuOpenChange,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    onMenuOpenChange(next);
  };

  const handleLinkClick = (target: NavTarget) => {
    setMenuOpen(false);
    onMenuOpenChange(false);
    onNavigate(target);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        onMenuOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, onMenuOpenChange]);

  const wordmarkOpacity = clamp((walkProgress - 0.14) / 0.1, 0, 1);
  const activeLight = isLight && !menuOpen;
  const barOffset = isMobile ? 'calc(8.5 * var(--u))' : 'calc(10 * var(--u))';

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 flex items-center w-full select-none"
        style={{
          padding: isMobile
            ? 'calc(22 * var(--u)) calc(20 * var(--u))'
            : 'calc(26 * var(--u)) calc(46 * var(--u))',
          gap: isMobile ? 'calc(20 * var(--u))' : 'calc(40 * var(--u))',
          color: activeLight ? 'var(--ink)' : 'var(--bone)',
          backgroundColor: activeLight
            ? 'rgba(241, 238, 232, 0.9)'
            : 'transparent',
          backdropFilter: activeLight ? 'blur(10px)' : 'none',
          WebkitBackdropFilter: activeLight ? 'blur(10px)' : 'none',
          boxShadow: activeLight
            ? '0 1px 0 rgba(20, 24, 33, 0.08)'
            : 'none',
          transition:
            'color 0.4s ease, background-color 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        <div
          className="hs-load-reveal flex items-center"
          style={{ animationDelay: '0s' }}
        >
          <button
            type="button"
            onClick={toggleMenu}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="relative flex flex-col justify-between cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D2A65A]"
            style={{
              width: isMobile ? 'calc(28 * var(--u))' : 'calc(32 * var(--u))',
              height: isMobile ? 'calc(19 * var(--u))' : 'calc(22 * var(--u))',
            }}
          >
            <span
              className="block w-full bg-current"
              style={{
                height: '2px',
                transformOrigin: 'center',
                transform: menuOpen
                  ? `translateY(${barOffset}) rotate(45deg)`
                  : 'translateY(0) rotate(0deg)',
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            <span
              className="block w-full bg-current"
              style={{
                height: '2px',
                opacity: menuOpen ? 0 : 1,
                transition: 'opacity 0.25s ease',
              }}
            />
            <span
              className="block w-full bg-current"
              style={{
                height: '2px',
                transformOrigin: 'center',
                transform: menuOpen
                  ? `translateY(calc(-1 * ${barOffset})) rotate(-45deg)`
                  : 'translateY(0) rotate(0deg)',
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </button>
        </div>

        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (menuOpen) {
              setMenuOpen(false);
              onMenuOpenChange(false);
            }
            onNavigate('story');
          }}
          className="font-display font-extrabold ml-auto no-underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D2A65A]"
          style={{
            fontSize: isMobile
              ? 'calc(13 * var(--u))'
              : 'calc(19 * var(--u))',
            letterSpacing: isMobile ? '0.1em' : '0.14em',
            color: activeLight ? 'var(--ink)' : 'var(--brass-hi)',
            opacity: menuOpen ? 1 : wordmarkOpacity,
            pointerEvents: menuOpen || wordmarkOpacity > 0.05 ? 'auto' : 'none',
            transition: 'color 0.4s ease',
          }}
        >
          Anto Studios
        </a>
      </header>

      <nav
        aria-label="Primary navigation"
        aria-hidden={!menuOpen}
        className={`hs-menu-overlay fixed inset-0 z-40 flex flex-col justify-center ${
          menuOpen ? 'is-open' : ''
        }`}
        style={{
          backgroundColor: 'var(--dark)',
          padding: isMobile
            ? 'calc(22 * var(--u)) calc(20 * var(--u))'
            : 'calc(26 * var(--u)) calc(46 * var(--u))',
        }}
      >
        <ul className="list-none m-0 p-0 flex flex-col items-start gap-[calc(16*var(--u))]">
          {MENU_ITEMS.map((item, idx) => (
            <li key={item.target} className="overflow-hidden">
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => handleLinkClick(item.target)}
                className="hs-menu-link font-display font-black bg-transparent border-0 p-0 cursor-pointer text-left text-[#F1EEE8] hover:text-[#D2A65A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D2A65A]"
                style={{
                  fontSize: isMobile
                    ? 'calc(52 * var(--u))'
                    : 'calc(96 * var(--u))',
                  lineHeight: 0.95,
                  transitionDelay: menuOpen ? `${idx * 0.06}s` : '0s',
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
