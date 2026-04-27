import { NextResponse } from 'next/server';

const SYSCOM_BASE_URL = process.env.SYSCOM_BASE_URL || 'https://developers.syscom.mx';
const SYSCOM_CLIENT_ID = process.env.SYSCOM_CLIENT_ID;
const SYSCOM_CLIENT_SECRET = process.env.SYSCOM_CLIENT_SECRET;

let tokenCache: { token: string; expiresAt: number } | null = null;

async function getSyscomToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.token;

  const res = await fetch(`${SYSCOM_BASE_URL}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: SYSCOM_CLIENT_ID,
      client_secret: SYSCOM_CLIENT_SECRET,
      grant_type: 'client_credentials',
    }),
  });

  const data = await res.json();
  if (!data.access_token) throw new Error('Syscom: no se obtuvo access_token');

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + ((data.expires_in || 3600) * 1000) - 60000,
  };
  return tokenCache.token;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  const category = searchParams.get('category');

  if (!query && !category) {
    return NextResponse.json({ error: 'Falta parámetro de búsqueda (q) o categoría' }, { status: 400 });
  }

  try {
    const token = await getSyscomToken();
    let url = `${SYSCOM_BASE_URL}/api/v1/productos?`;
    if (query) url += `busqueda=${encodeURIComponent(query)}&`;
    if (category) url += `categoria=${category}`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
