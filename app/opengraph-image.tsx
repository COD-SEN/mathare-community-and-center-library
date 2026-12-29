import { ImageResponse } from 'next/og'
import { site } from '@/lib/site'

export const alt = 'Mathare Community Centre Library — a community library in Mathare, Nairobi'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const shelfLines = Array.from({ length: 32 }, (_, index) => index)

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '76px 84px 68px',
          background: '#122C21',
          color: '#FDF8F2',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
          {shelfLines.map((line) => (
            <div
              key={line}
              style={{
                width: 37.5,
                height: '100%',
                borderRight: '1px solid rgba(253, 248, 242, 0.07)',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 64,
              height: 64,
              borderRadius: 16,
              background: '#E07A5F',
              color: '#122C21',
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            M
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 5,
              textTransform: 'uppercase',
              color: '#E07A5F',
            }}
          >
            Mathare, Nairobi · Since 2018
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div
            style={{
              display: 'flex',
              maxWidth: 960,
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: -1.5,
            }}
          >
            Mathare Community Centre Library
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: 'rgba(253, 248, 242, 0.82)' }}>
            {site.tagline} Serving 200+ pupils and students in Mathare.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 26,
            borderTop: '1px solid rgba(253, 248, 242, 0.2)',
            fontSize: 24,
            color: 'rgba(253, 248, 242, 0.78)',
          }}
        >
          <div style={{ display: 'flex' }}>Operated by Hope and Dignity Kenya</div>
          <div style={{ display: 'flex', color: '#E07A5F' }}>
            200+ learners · 790+ monthly visits
          </div>
        </div>
      </div>
    ),
    size,
  )
}
