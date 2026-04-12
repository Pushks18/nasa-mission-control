import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const key = import.meta.env.NASA_API_KEY || 'DEMO_KEY';
  try {
    const res = await fetch(`https://api.nasa.gov/mars-photos/api/v1/rovers/perseverance/latest_photos?api_key=${key}`);
    const data = await res.json();
    const photos = (data.latest_photos || []).slice(0, 6).map((p: any) => ({
      id: p.id,
      img_src: p.img_src,
      earth_date: p.earth_date,
      sol: p.sol,
      camera: p.camera.full_name,
      rover: p.rover.name,
    }));
    return new Response(JSON.stringify(photos), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=3600' },
    });
  } catch {
    return new Response(JSON.stringify([]), { status: 502 });
  }
};
