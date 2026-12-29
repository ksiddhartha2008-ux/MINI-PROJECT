import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';

/** Calibrated instrument settling curve — fast response, zero overshoot. */
export const EASE_CALIBRATED = [0.16, 1, 0.3, 1] as const;

/** Tactile spring for shared-element highlights, drawers, and active sliders. */
export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.78,
};

/**
 * Hairline scroll-progress indicator anchored to the bottom of the sticky top bar.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[2px] w-full bg-cyan-500/90 dark:bg-cyan-400/90 pointer-events-none"
    />
  );
}

/**
 * Subtle compositor-only viewport reveal for lower sections while keeping initial
 * above-the-fold content immediately readable.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 14,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.38, delay, ease: EASE_CALIBRATED }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth entrance stagger wrapper for immediate above-the-fold sections & KPI rows.
 */
export function FadeShiftBlock({
  children,
  delay = 0,
  y = 10,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay, ease: EASE_CALIBRATED }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated numeric readout using requestAnimationFrame interpolation.
 * Preserves tabular-nums width so neighboring labels never shift horizontally.
 */
export function AnimatedNumber({
  value,
  decimals = 3,
  prefix = '',
  className = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const delta = value - startVal;
    if (Math.abs(delta) < 1e-6) {
      setDisplay(value);
      return;
    }

    const durationMs = 260;
    const startMs = performance.now();
    let rafId = 0;

    function tick(now: number) {
      const t = Math.min(1, (now - startMs) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + delta * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {display.toFixed(decimals)}
    </span>
  );
}

/**
 * Subtle floating "Scroll to top" button that fades and rises smoothly after scrolling down.
 */
export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 280);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Scroll to top"
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.92 }}
          whileHover={{ y: -2, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.18, ease: EASE_CALIBRATED }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-5 right-5 z-40 p-2.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm text-slate-700 dark:text-slate-200 shadow-sm hover:border-cyan-500/70 hover:text-cyan-600 dark:hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
