import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { HAS_LOGO } from '../generated/assets';

/**
 * Logo da Lenari. Usa assets/logo-lenari.png quando existe (copiado para
 * public/ pelo `npm run prepare-assets`). Sem o arquivo, mostra uma marca
 * provisória em texto — troque colocando o PNG em assets/.
 */
export const Logo: React.FC<{ height: number; dark: boolean; wordmark?: boolean }> = ({ height, dark, wordmark = true }) => {
  if (HAS_LOGO) return <Img src={staticFile('logo-lenari.png')} style={{ height, width: 'auto', objectFit: 'contain' }} />;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: height * 0.28 }}>
      <div
        style={{
          width: height,
          height,
          borderRadius: height * 0.28,
          background: GRAD,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 ${height * 0.12}px ${height * 0.45}px rgba(91,92,255,0.45)`,
        }}
      >
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: height * 0.62, color: C.white, letterSpacing: '-0.04em', marginTop: -height * 0.04 }}>L</span>
      </div>
      {wordmark && (
        <div style={{ fontFamily: FONT, lineHeight: 0.95, color: dark ? C.white : C.black }}>
          <div style={{ fontWeight: 800, fontSize: height * 0.5, letterSpacing: '-0.02em' }}>lenari</div>
          <div style={{ fontWeight: 600, fontSize: height * 0.27, letterSpacing: '0.32em', opacity: 0.75 }}>STUDIO</div>
        </div>
      )}
    </div>
  );
};
