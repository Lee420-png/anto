import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';

interface RevealBlockProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

export function RevealBlock({
  children,
  delay = 0,
  className = '',
  style,
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.2] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`hs-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{
        transitionDelay: visible ? `${delay}s` : '0s',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
