import { emblemContours, emblemStones, emblemViewBox } from './emblem';

export function EmblemFallback() {
  return (
    <svg className="lab-emblem-fallback" viewBox={emblemViewBox} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="velks-emblem-face" x1="0%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#8271a3" />
          <stop offset="33%" stopColor="#36214d" />
          <stop offset="68%" stopColor="#20132f" />
          <stop offset="100%" stopColor="#654b7f" />
        </linearGradient>
        <linearGradient id="velks-emblem-edge" x1="5%" y1="10%" x2="100%" y2="87%">
          <stop offset="0%" stopColor="#8867c7" />
          <stop offset="45%" stopColor="#e2c38a" />
          <stop offset="70%" stopColor="#856dbc" />
          <stop offset="100%" stopColor="#c9a66b" />
        </linearGradient>
      </defs>
      <g fill="url(#velks-emblem-face)" stroke="url(#velks-emblem-edge)" strokeWidth="8" strokeLinejoin="round" paintOrder="stroke fill">
        {emblemContours.map(outline => <path key={outline} d={outline} />)}
      </g>
      {emblemStones.map(({ x, y, w, h, turn }) => (
        <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ') rotate(' + turn + ')'}>
          <polygon points={'0,' + -h + ' ' + w + ',0 0,' + h + ' ' + -w + ',0'} fill="#c9a66b" />
          <polygon points={'0,' + -h + ' 0,0 ' + w + ',0'} fill="#f3dab3" />
          <polygon points={'0,0 ' + w + ',0 0,' + h} fill="#80589f" />
        </g>
      ))}
    </svg>
  );
}
