import { useEffect, useRef } from 'react';
import './velksSignature.css';

const wordmark = [
  'M26 27H89L144 170L198 27H260L174 217H112Z',
  'M285 27H466V65H339V102H449V139H339V179H468V217H285Z',
  'M500 27H554V177H670V217H500Z',
  'M697 27H752V108L832 27H899L805 118L905 217H834L752 135V217H697Z',
  'M1156 27V66H1005C987 66 978 73 978 84C978 96 988 101 1011 102L1093 107C1148 110 1174 129 1174 161C1174 196 1145 217 1097 217H927V177H1091C1109 177 1118 172 1118 160C1118 148 1107 143 1084 142L1001 138C949 135 923 116 923 84C923 48 952 27 1001 27Z',
].join(' ');

export function VelksSignature() {
  const container = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = container.current;
    const canvas = surface.current;
    if (!stage || !canvas) return;
    let disposed = false;
    let disposeField: (() => void) | undefined;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      void import('./signatureField').then(({ mountSignatureField }) => {
        if (!disposed) disposeField = mountSignatureField(canvas, stage);
      }).catch(() => {
        if (!disposed) canvas.hidden = true;
      });
    }, { rootMargin: '240px 0px' });
    near.observe(stage);
    return () => {
      disposed = true;
      near.disconnect();
      disposeField?.();
    };
  }, []);

  return (
    <div className="lab-signature" ref={container} role="img" aria-label="VELKS">
      <canvas className="lab-signature-field" ref={surface} aria-hidden="true" />
      <div className="lab-signature-atmosphere" aria-hidden="true" />
      <svg className="lab-signature-wordmark" viewBox="0 0 1200 254" width="1200" height="254" aria-hidden="true" focusable="false">
        <defs>
          <path id="velks-final-contour" d={wordmark} />
          <linearGradient id="velks-final-metal" x1=".09" y1=".08" x2=".86" y2="1">
            <stop stopColor="#ffefcf" />
            <stop offset=".19" stopColor="#e3b87c" />
            <stop offset=".38" stopColor="#b77949" />
            <stop offset=".49" stopColor="#f8dbab" />
            <stop offset=".66" stopColor="#e0ab73" />
            <stop offset="1" stopColor="#a36e54" />
          </linearGradient>
          <linearGradient id="velks-final-edge" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#d9975e" />
            <stop offset=".59" stopColor="#603b53" />
            <stop offset="1" stopColor="#331e47" />
          </linearGradient>
          <linearGradient id="velks-final-rim" x1=".08" y1="0" x2=".55" y2="1">
            <stop stopColor="#fff1d0" stopOpacity=".91" />
            <stop offset=".43" stopColor="#f0bf8c" stopOpacity=".7" />
            <stop offset=".66" stopColor="#edc19f" stopOpacity=".08" />
            <stop offset="1" stopColor="#c69df6" stopOpacity=".55" />
          </linearGradient>
          <linearGradient id="velks-final-reflection">
            <stop stopColor="#fff0c3" stopOpacity="0" />
            <stop offset=".53" stopColor="#fff3d5" stopOpacity=".42" />
            <stop offset="1" stopColor="#fff0c3" stopOpacity="0" />
          </linearGradient>
          <clipPath id="velks-final-clip"><use href="#velks-final-contour" /></clipPath>
        </defs>
        <use href="#velks-final-contour" fill="#1b102a" stroke="#1b102a" strokeWidth="7" strokeLinejoin="round" transform="translate(4 10)" />
        <use href="#velks-final-contour" fill="url(#velks-final-edge)" stroke="url(#velks-final-edge)" strokeWidth="4" strokeLinejoin="round" transform="translate(2 5)" />
        <use href="#velks-final-contour" fill="url(#velks-final-metal)" stroke="url(#velks-final-rim)" strokeWidth="1.45" strokeLinejoin="round" />
        <g clipPath="url(#velks-final-clip)">
          <path className="lab-signature-reflection" d="M51 0h172l198 254H249z" fill="url(#velks-final-reflection)" />
        </g>
      </svg>
    </div>
  );
}
