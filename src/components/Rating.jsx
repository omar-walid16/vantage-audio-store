export default function Rating({ value = 0, count, size = 'sm' }) {
  const rounded = Math.round(value * 2) / 2
  return (
    <span className={`rating rating--${size}`} aria-label={`Rated ${value} out of 5`}>
      <span className="rating__stars" aria-hidden="true">
        <span className="rating__base">★★★★★</span>
        <span className="rating__fill" style={{ width: `${(rounded / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      {typeof count === 'number' && <span className="rating__count">{count}</span>}
    </span>
  )
}
