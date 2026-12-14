import { continueRender, delayRender, staticFile } from 'remotion';

const faces: [string, string, string][] = [
  ['Montserrat', 'fonts/montserrat-latin-600-normal.woff2', '600'],
  ['Montserrat', 'fonts/montserrat-latin-700-normal.woff2', '700'],
  ['Montserrat', 'fonts/montserrat-latin-800-normal.woff2', '800'],
  ['Anton', 'fonts/anton-latin-400-normal.woff2', '400'],
];

let started = false;
export function loadFonts() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('fonts');
  Promise.all(
    faces.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, { weight });
      document.fonts.add(f);
      return f.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
