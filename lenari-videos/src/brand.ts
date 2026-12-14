export const C = {
  blue: '#3366FF',
  purple: '#8B5CF6',
  white: '#FFFFFF',
  black: '#1E1E1E',
  dark: '#0E0E13',
  dark2: '#161622',
  light: '#F4F5F7',
  lav: '#EDE9FE',
  indigo: '#E0E7FF',
  lilac: '#A78BFA',
  red: '#F0445B',
  green: '#22C58B',
  gray: '#8A8FA3',
};
export const GRAD = `linear-gradient(100deg, ${C.blue} 0%, ${C.purple} 100%)`;
export const FONT = 'Montserrat, sans-serif';
export const IMPACT = 'Anton, Impact, sans-serif';
export const HANDLE = '@lenaristudio';
export const LINK = 'lenaristudio.com/links';

// Zonas seguras (TikTok/Reels)
export const SAFE = { top: 220, bottom: 1450, left: 80, right: 1080 - 140 };
export const SAFE_W = SAFE.right - SAFE.left; // 860
// Área de conteúdo: deixa folga para o zoom de câmera (até 108%) não invadir a zona do app.
export const CONTENT = { left: 120, width: 780, cx: 510, cy: 835 };
