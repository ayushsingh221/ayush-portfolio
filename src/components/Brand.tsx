import mark from '../art/mark.json'

export function BrandMark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 85 26" fill="currentColor" aria-hidden="true">
    {mark.polygons.map((polygon, i) =>
      <polygon key={i} points={polygon.map(point => point.join(',')).join(' ')} fill={i === mark.polygons.length - 1 ? 'var(--accent)' : undefined} />)}
  </svg>
}
