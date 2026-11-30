import { emblemContours, emblemStones, emblemViewBox } from './emblem';

export function BrandEmblem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={emblemViewBox} aria-hidden="true" focusable="false">
      <path d={emblemContours.join(' ')} fill="currentColor" />
      {emblemStones.map(({ x, y, w, h, turn }) => (
        <path key={x + '-' + y} d={'M0 ' + -h + ' ' + w + ' 0 0 ' + h + ' ' + -w + ' 0z'}
          transform={'translate(' + x + ' ' + y + ') rotate(' + turn + ')'} fill="currentColor" />
      ))}
    </svg>
  );
}
