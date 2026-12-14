/** Original ink swordsperson — section-intro fallback until a character sprite sheet exists. */
export default function Silhouette({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 260" aria-hidden="true">
      <path d="M84 72 Q40 70 6 100 Q50 86 86 84Z" fill={color} opacity={0.7} />
      <path d="M70 52 L56 28 L80 36 L86 16 L100 32 L118 24 L112 50Z" fill="#0b0a1c" />
      <circle cx="92" cy="54" r="20" fill="#0b0a1c" />
      <path d="M78 74 Q56 130 34 240 L156 240 Q128 140 108 74Z" fill="#0b0a1c" />
      <path d="M100 92 L150 112 L154 104 L104 82Z" fill="#0b0a1c" />
      <path d="M148 110 L196 18 L199 20 L153 113Z" fill={color} />
      <path d="M34 240 Q95 222 156 240" stroke={color} strokeWidth={3} fill="none" />
    </svg>
  );
}
