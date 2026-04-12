import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  try {
    const res = await fetch('http://api.open-notify.org/iss-now.json');
    const data = await res.json();
    return new Response(JSON.stringify({
      latitude: parseFloat(data.iss_position.latitude),
      longitude: parseFloat(data.iss_position.longitude),
      altitude: 420,
      velocity: 27580,
    }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=5, s-maxage=10, stale-while-revalidate=30' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'ISS data unavailable' }), { status: 502 });
  }
};
