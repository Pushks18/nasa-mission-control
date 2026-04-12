import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const key = import.meta.env.NASA_API_KEY || 'DEMO_KEY';
  try {
    const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${key}`);
    const data = await res.json();
    return new Response(JSON.stringify({
      title: data.title,
      url: data.url,
      hdurl: data.hdurl,
      explanation: data.explanation,
      date: data.date,
      media_type: data.media_type,
    }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=3600' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'APOD unavailable' }), { status: 502 });
  }
};
