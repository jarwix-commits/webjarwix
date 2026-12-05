import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getSiteSection } from '@/lib/cms';

export const revalidate = 60;
export const alt = 'Jarwix — AI-Powered Growth Agency';
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function Image() {
  const seo = await getSiteSection('site.seo');

  const fontData = await readFile(
    join(process.cwd(), 'public/Hanson-Bold.ttf')
  );

  const relativeLogoPath = seo.ogLogoPath.startsWith('/')
    ? seo.ogLogoPath.replace(/^\/+/, '')
    : 'logo.png';
  let logoBase64: string;
  try {
    logoBase64 = await readFile(join(process.cwd(), 'public', relativeLogoPath), 'base64');
  } catch {
    logoBase64 = await readFile(join(process.cwd(), 'public/logo.png'), 'base64');
  }
  const logoSrc = `data:image/png;base64,${logoBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)',
          color: '#FFF5F0',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 50% -20%, rgba(255,90,31,0.2) 0%, transparent 70%)',
          }}
        />

        {/* Logo Mark */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '50px',
          }}
        >
          <img src={logoSrc} alt={seo.siteName} style={{ width: 423, height: 82 }} />
        </div>

        <div
          style={{
            fontFamily: '"Hanson Bold"',
            fontSize: 54,
            textAlign: 'center',
            padding: '0 100px',
            lineHeight: 1.15,
            letterSpacing: '-1px',
          }}
        >
          {seo.ogHeadline}
        </div>

        <div
          style={{
            marginTop: '40px',
            fontSize: 24,
            color: 'rgba(255,245,240,0.6)',
            textAlign: 'center',
            letterSpacing: '4px',
            textTransform: 'uppercase',
          }}
        >
          {seo.ogTagline}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: 'Hanson Bold',
          data: fontData,
          style: 'normal',
        },
      ],
    }
  );
}
