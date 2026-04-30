import { motion } from "framer-motion";
import { useEffect, useState } from "react";


export default function StatCard({
  title,
  value,
  icon: Icon,
  suffix = "",
  decimals = 0,
  helper
}) {
  const numericValue = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let animationFrameId;
    let startTimestamp;
    const duration = 900;

    const step = (timestamp) => {
      if (!startTimestamp) {
        startTimestamp = timestamp;
      }
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setDisplayValue(numericValue * progress);
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [numericValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass-card glow-border p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-300/80">{title}</p>
          <p className="mt-3 font-heading text-4xl font-bold text-white">
            {displayValue.toFixed(decimals)}
            {suffix}
          </p>
          {helper ? <p className="mt-3 text-sm text-cyan/80">{helper}</p> : null}
        </div>
        <div className="rounded-2xl border border-electric/20 bg-electric/10 p-3 text-electric">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}
