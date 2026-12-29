import { type ReactNode, memo, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';

/** ColorOS Luminous fluid settling curve — silky deceleration, zero abrupt stop. */
export const EASE_CALIBRATED = [0.22, 1, 0.36, 1] as const;

/** Fluid shared-element spring for gliding capsules, tabs, and mobile sheets. */
export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.82,
};

/** Ultra-soft spring for page continuity and large frosted panel shifts. */
export const SPRING_FLUID = {
  type: 'spring' as const,
  stiffness: 290,
  damping: 30,
  mass: 0.9,
};

/** Directional page transition variants inspired by ColorOS parallel view continuity. */
export const PAGE_SHIFT_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 22 : -22,
    scale: 0.986,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -18 : 18,
    scale: 0.99,
  }),
};

/**
 * Hairline Luminous scroll-progress indicator anchored to the bottom of the sticky top bar.
 */
export const ScrollProgressBar = memo(function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 pointer-events-none"
    />
  );
});

/**
 * Compositor-only viewport reveal for lower sections with subtle lift and scale settle.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.44, delay, ease: EASE_CALIBRATED }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth entrance wrapper for scanner-level content switching and primary sections.
 */
export function FadeShiftBlock({
  children,
  delay = 0,
  y = 12,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.38, delay, ease: EASE_CALIBRATED }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered wrapper for KPI metric strips so cards cascade in fluidly like ColorOS widgets.
 */
export function StaggerCard({
  children,
  index = 0,
  className,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.975 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.045, 0.24),
        ease: EASE_CALIBRATED,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated numeric readout using requestAnimationFrame interpolation.
 * Uses a ref-based render throttle and preserves tabular-nums width.
 */
export const AnimatedNumber = memo(function AnimatedNumber({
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

    const durationMs = 340;
    const startMs = performance.now();
    let rafId = 0;

    function tick(now: number) {
      const t = Math.min(1, (now - startMs) / durationMs);
      // Quintic ease-out matching ColorOS fluid counter settle
      const eased = 1 - Math.pow(1 - t, 4);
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
});

/**
 * Frosted Luminous "Scroll to top" floating button that rises smoothly after scrolling down.
 */
export const ScrollToTopButton = memo(function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setVisible(window.scrollY > 260);
        ticking = false;
      });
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
          initial={{ opacity: 0, y: 16, scale: 0.86 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.88 }}
          whileHover={{ y: -2.5, scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING_TACTILE}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-2xl luminous-panel text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
});
