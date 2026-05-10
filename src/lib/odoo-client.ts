const ODOO_URL = process.env.ODOO_URL || 'https://digiall.odoo.com';

/**
 * Search products using Odoo's public website autocomplete endpoint.
 * No authentication required — works from any server.
 */
export async function searchProducts(
  query: string,
  limit = 10,
): Promise<OdooProduct[]> {
  const res = await fetch(`${ODOO_URL}/website/snippet/autocomplete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      params: {
        search_type: 'products',
        term: query,
        order: 'website_sequence asc',
        limit,
        options: {
          allowFuzzy: true,
          displayDescription: true,
          displayPrice: true,
          displayImage: true,
          displayExtraLink: false,
          displayDetail: true,
        },
      },
    }),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(`Odoo search error: ${data.error.message || JSON.stringify(data.error)}`);
  }

  const results = data.result?.results || [];

  return results
    .filter((r: AutocompleteResult) => !r._fa || r._fa !== 'fa-folder-o')
    .map((r: AutocompleteResult) => ({
      id: 0,
      name: stripHtml(r.name),
      list_price: parsePrice(r.detail || ''),
      website_url: r.website_url,
      description_sale: stripHtml(r.description || ''),
      default_code: r.default_code || false,
    }));
}

/**
 * Search product categories using Odoo's public autocomplete.
 */
export async function getProductCategories(
  query = '',
): Promise<OdooCategory[]> {
  const res = await fetch(`${ODOO_URL}/website/snippet/autocomplete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      params: {
        search_type: 'products',
        term: query || 'a',
        order: 'name asc',
        limit: 20,
        options: {
          allowFuzzy: true,
          displayDescription: false,
          displayPrice: false,
          displayImage: false,
          displayExtraLink: false,
          displayDetail: false,
        },
      },
    }),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(`Odoo category error: ${data.error.message}`);
  }

  const results = data.result?.results || [];

  // Categories have the folder icon
  return results
    .filter((r: AutocompleteResult) => r._fa === 'fa-folder-o')
    .map((r: AutocompleteResult) => ({
      id: 0,
      name: stripHtml(r.name),
      display_name: stripHtml(r.name),
      website_url: r.website_url,
    }));
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

function parsePrice(detail: string): number {
  // detail looks like "$1,234.56" or "$ 1,234.56 MXN"
  const match = detail.replace(/,/g, '').match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

interface AutocompleteResult {
  _fa?: string;
  name: string;
  website_url: string;
  description?: string;
  detail?: string;
  detail_strike?: string;
  default_code?: string;
  image_url?: string;
}

export interface OdooProduct {
  id: number;
  name: string;
  list_price: number;
  website_url: string;
  description_sale: string | false;
  default_code: string | false;
}

export interface OdooCategory {
  id: number;
  name: string;
  display_name: string;
  website_url: string;
}
