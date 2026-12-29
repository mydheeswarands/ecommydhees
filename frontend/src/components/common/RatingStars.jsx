import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 14, showValue = false, count }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={star <= full ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'}
          />
        ))}
      </span>
      {showValue && <span className="text-xs font-medium text-charcoal ml-0.5">{Number(rating).toFixed(1)}</span>}
      {count !== undefined && <span className="text-xs text-charcoal-light">({count})</span>}
    </span>
  );
}
