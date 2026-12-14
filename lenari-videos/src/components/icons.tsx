import React from 'react';
import type { IconName } from '../../videos/types';

// Ícones próprios em linha (grade 24x24). Nenhum logo de terceiros.
const P: Record<IconName, React.ReactNode> = {
  money: (<><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.8" /><path d="M6 9.5v5M18 9.5v5" /></>),
  trash: (<><path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13" /><path d="M10 11v5.5M14 11v5.5" /></>),
  image: (<><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.5" cy="9.5" r="1.8" /><path d="M3.5 17l5-5 4 4 3-3 5 5" /></>),
  text: (<><path d="M4 6h16M4 10.5h16M4 15h11M4 19.5h7" /></>),
  video: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3z" /></>),
  chat: (<><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></>),
  x: (<><path d="M6 6l12 12M18 6L6 18" /></>),
  check: (<><path d="M4.5 12.5l5 5L19.5 7" /></>),
  send: (<><path d="M21 3L10 14" /><path d="M21 3l-6.5 18-4.5-7-7-4.5z" /></>),
  store: (<><path d="M3.5 9l1.5-5h14l1.5 5" /><path d="M3.5 9a2.8 2.8 0 005.6 0 2.8 2.8 0 005.8 0 2.8 2.8 0 005.6 0" /><path d="M5 11.5V20h14v-8.5M10 20v-5h4v5" /></>),
  search: (<><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>),
  stopwatch: (<><circle cx="12" cy="13.5" r="7.5" /><path d="M12 13.5V9.5M10 2.5h4M12 2.5V6M18.5 6.5l1.5-1.5" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" /></>),
  link: (<><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1" /></>),
  linkBroken: (<><path d="M14.5 6.5l1-1a4.5 4.5 0 016.4 6.4l-2 2" /><path d="M9.5 17.5l-1 1a4.5 4.5 0 01-6.4-6.4l2-2" /><path d="M8 3v3M3 8h3M16 21v-3M21 16h-3" /></>),
  warning: (<><path d="M12 3.5l9.5 16.5h-19z" /><path d="M12 10v4.5M12 17.2v.3" /></>),
  bolt: (<><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" /></>),
  eye: (<><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  heart: (<><path d="M12 20s-7.5-4.6-9-9.5C2 7 4.2 4.5 7.2 4.5c2 0 3.6 1.2 4.8 3 1.2-1.8 2.8-3 4.8-3 3 0 5.2 2.5 4.2 6C19.5 15.4 12 20 12 20z" /></>),
  pen: (<><path d="M4 20l1-4.5L16 4.5a2.1 2.1 0 013 3L8 18.5z" /><path d="M14 6.5l3 3" /></>),
  megaphone: (<><path d="M3.5 10v4h3l8 4.5v-13l-8 4.5z" /><path d="M18 9a4 4 0 010 6M7 14l1.5 6" /></>),
  cart: (<><path d="M2.5 3.5h3l2.4 11.5h10.6l2-8H6.6" /><circle cx="9.5" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></>),
  target: (<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></>),
  arrowRight: (<><path d="M4 12h15M13 6l6 6-6 6" /></>),
  sparkle: (<><path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></>),
  bookmark: (<><path d="M6 3.5h12v17l-6-4.5-6 4.5z" /></>),
  share: (<><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" /></>),
  lightbulb: (<><path d="M9 17.5h6M10 21h4M8.5 14.5A6.5 6.5 0 1115.5 14.5c-.8.8-1.2 1.6-1.2 3h-4.6c0-1.4-.4-2.2-1.2-3z" /></>),
  mic: (<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" /></>),
  pin: (<><path d="M12 21.5s-7-6.6-7-12a7 7 0 0114 0c0 5.4-7 12-7 12z" /><circle cx="12" cy="9.5" r="2.6" /></>),
};

export const Icon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
  /** 0..1: quanto do traço já foi desenhado */
  draw?: number;
  style?: React.CSSProperties;
}> = ({ name, size = 48, color = 'currentColor', stroke = 1.8, draw = 1, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <g
      // pathLength normalizado para o efeito de "desenhar o traço"
      style={{ strokeDasharray: draw < 1 ? '1 1' : undefined, strokeDashoffset: draw < 1 ? 1 - draw : undefined }}
    >
      {React.Children.map((P[name] as React.ReactElement<{ children: React.ReactNode }>).props.children, (child: any) =>
        React.cloneElement(child, { pathLength: 1 } as any),
      )}
    </g>
  </svg>
);
