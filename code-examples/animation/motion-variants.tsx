// Original example for AI-Skills (animation-engineering skill).
// Pattern: Motion variants orchestrate enter/exit; a spring-driven
// MotionValue animates without re-rendering the component tree.
// Requires: motion (motion/react) + react.
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } },
  exit: { opacity: 0, y: 8, transition: { duration: 0.15 } },
};

export function AnimatedList({ names }: { names: string[] }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.ul
      variants={list}
      initial="hidden"
      animate="show"
      exit="exit"
      // Respect reduced-motion: disable transform movement, keep opacity fades short.
      transition={reduceMotion ? { duration: 0.01 } : undefined}
    >
      {names.map((name) => (
        <motion.li key={name} variants={item}>
          {name}
        </motion.li>
      ))}
    </motion.ul>
  );
}

// Value-without-render: pointer position -> spring -> direct style write.
export function DragGlow() {
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 140, damping: 20, mass: 0.4 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = springX.on('change', (v) => {
      if (ref.current) ref.current.style.transform = `translateX(${v}px)`;
    });
    return unsubscribe; // cleanup on unmount
  }, [springX]);

  return (
    <div onPointerMove={(e) => x.set(e.clientX)}>
      <div ref={ref}>Spring-followed element (no React re-render per frame)</div>
    </div>
  );
}
