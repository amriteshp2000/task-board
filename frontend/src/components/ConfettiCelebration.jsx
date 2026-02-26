import { useEffect, useRef } from 'react';

/**
 * ConfettiCelebration - Triggers a confetti animation when all tasks are completed.
 *
 * Part of the UNIQUE FEATURE: visual celebration feedback system.
 * Uses the canvas-confetti library for particle effects.
 */
const ConfettiCelebration = ({ trigger }) => {
  const hasFired = useRef(false);

  useEffect(() => {
    if (trigger && !hasFired.current) {
      hasFired.current = true;

      import('canvas-confetti').then((confettiModule) => {
        const confetti = confettiModule.default;

        const fireConfetti = () => {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { x: 0.2, y: 0.6 },
            colors: ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'],
          });
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { x: 0.8, y: 0.6 },
            colors: ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'],
          });
        };

        fireConfetti();
        setTimeout(fireConfetti, 300);
      }).catch(err => {
        // Add error handling for the dynamic import
        console.error("Failed to load confetti module:", err);
      });
    }

    if (!trigger) {
      hasFired.current = false;
    }
  }, [trigger]);

  return null;
};

export default ConfettiCelebration;