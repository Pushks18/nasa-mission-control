import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  try {
    const res = await fetch('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=3&mode=list');
    if (!res.ok) throw new Error('Launch API failed');
    const data = await res.json();
    const launches = data.results.map((l: any) => ({
      name: l.name,
      net: l.net,
      pad: l.pad?.name || 'Unknown',
      location: l.pad?.location?.name || 'Unknown',
      status: l.status?.abbrev || 'TBD',
    }));
    return new Response(JSON.stringify(launches), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=600' },
    });
  } catch {
    return new Response(JSON.stringify([]), { status: 502 });
  }
};
