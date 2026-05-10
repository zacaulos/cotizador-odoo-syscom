import { tool } from 'ai';
import { z } from 'zod';
import { searchProducts, getProductCategories } from '@/lib/odoo-client';

const ODOO_URL = process.env.ODOO_URL || 'https://digiall.odoo.com';

export const searchProductsTool = tool({
  description:
    'Busca productos en el catálogo de la tienda en línea. ' +
    'Usa esto cuando el usuario pida productos, cámaras, grabadores, cables, o cualquier artículo. ' +
    'Devuelve los productos encontrados y genera comandos para que la página navegue a los resultados.',
  inputSchema: z.object({
    query: z.string().describe('Término de búsqueda (ej: "cámara 4mp", "nvr 8 canales", "cable utp")'),
    limit: z.number().optional().default(6).describe('Máximo de resultados'),
  }),
  execute: async ({ query, limit }) => {
    const products = await searchProducts(query, limit);
    return {
      products: products.map(p => ({
        name: p.name,
        price: p.list_price,
        url: `${ODOO_URL}${p.website_url}`,
        description: p.description_sale || '',
        sku: p.default_code || '',
      })),
      command: {
        type: 'navigate' as const,
        url: `${ODOO_URL}/shop?search=${encodeURIComponent(query)}`,
      },
    };
  },
});

export const browseCategoriesTool = tool({
  description:
    'Muestra las categorías de productos disponibles en la tienda. ' +
    'Úsalo cuando el usuario quiera explorar qué tipo de productos hay.',
  inputSchema: z.object({
    query: z.string().optional().default('').describe('Filtro opcional para categorías'),
  }),
  execute: async ({ query }) => {
    const categories = await getProductCategories(query);
    return {
      categories: categories.map(c => ({
        name: c.name,
        url: `${ODOO_URL}${c.website_url}`,
      })),
    };
  },
});

export const navigatePageTool = tool({
  description:
    'Navega la página del e-commerce a una URL específica. ' +
    'Úsalo para ir al carrito, a una categoría, o a la página principal de la tienda.',
  inputSchema: z.object({
    destination: z.enum(['shop', 'cart', 'category']).describe('Destino de navegación'),
    categorySlug: z.string().optional().describe('Slug de la categoría si destination es "category"'),
    searchQuery: z.string().optional().describe('Búsqueda si destination es "shop"'),
  }),
  execute: async ({ destination, categorySlug, searchQuery }) => {
    let url: string;
    switch (destination) {
      case 'shop':
        url = searchQuery
          ? `${ODOO_URL}/shop?search=${encodeURIComponent(searchQuery)}`
          : `${ODOO_URL}/shop`;
        break;
      case 'cart':
        url = `${ODOO_URL}/shop/cart`;
        break;
      case 'category':
        url = `${ODOO_URL}/shop/category/${categorySlug || ''}`;
        break;
    }

    return {
      command: { type: 'navigate' as const, url },
    };
  },
});
