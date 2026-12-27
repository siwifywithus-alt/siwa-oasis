import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const host = (request.headers.get('host') || 'siwify.com').toLowerCase().replace(/:\d+$/, '');
  const isSiwafy = host.includes('siwafy.com');
  const origin = isSiwafy ? 'https://siwafy.com' : 'https://siwify.com';
  const brand = isSiwafy ? 'SiWaFy' : 'SiWiFy';

  const businesses = await query<{ slug: string; name: string; name_ar: string | null; type_id: string | null }>(
    `SELECT slug, name, name_ar, type_id FROM businesses WHERE active = 1 AND slug IS NOT NULL ORDER BY featured DESC, created_at DESC LIMIT 40`
  ).catch(() => []);

  const bizLines = businesses
    .filter((b) => b.slug)
    .map((b) => `- ${b.name}${b.name_ar ? ` (${b.name_ar})` : ''} [${b.type_id || 'siwa'}]: ${origin}/${b.slug}`)
    .join('\n');

  const content = [
    `# ${brand} — Siwa Oasis & Egypt Direct Marketplace`,
    '',
    `> ${brand} (${origin}) connects travelers and investors directly with verified Siwa Oasis eco-lodges, luxury desert camps, 4x4 safaris, wellness retreats, fine dining, stargazing, organic Siwa products, and agricultural investments with 0% commission.`,
    '',
    '## Key Siwa Oasis Doors & Services',
    `- Main Hub (EN / AR / ZH): ${origin}/`,
    `- Siwa Market Directory: ${origin}/siwa`,
    `- Luxury Tourism, Retreats, Safaris, Dining & Stargazing (SIWAWE): ${origin}/tourism-template`,
    `- Agricultural Services & Farmland Investment: ${origin}/agri-services`,
    `- Farmawi Without Limits (Siwa Agricultural Assets): ${origin}/without-limits`,
    `- Fetra Luxury Siwa Products (Olives, Olive Oil, Royal Dates): ${origin}/fetra`,
    `- Tailor-Made Trip Planner: ${origin}/customize-journey`,
    '',
    '## Verified Businesses & Experiences in Siwa Oasis',
    bizLines || `- Browse all Siwa listings: ${origin}/siwa`,
    '',
    '## Languages Supported',
    `- English: ${origin}/en`,
    `- Arabic (العربية): ${origin}/ar`,
    `- Chinese (中文): ${origin}/zh`,
  ].join('\n');

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
}
