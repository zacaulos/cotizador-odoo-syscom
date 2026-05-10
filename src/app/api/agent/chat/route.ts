import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { ecommerceTools, ecommerceSystemPrompt } from '@/lib/agents/ecommerce-agent';

const ALLOWED_ORIGINS = [
  'https://www.digiall.com.mx',
  'https://digiall.com.mx',
  'https://digiall.odoo.com',
  'http://localhost:3000',
];

function getCorsHeaders(request: Request) {
  const origin = request.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
}

export async function POST(request: Request) {
  const corsHeaders = getCorsHeaders(request);
  const { messages } = (await request.json()) as { messages: UIMessage[] };

  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: anthropic('claude-sonnet-4-5'),
    system: ecommerceSystemPrompt,
    messages: modelMessages,
    tools: ecommerceTools,
    stopWhen: stepCountIs(5),
  });

  const response = result.toUIMessageStreamResponse();

  return new Response(response.body, {
    status: response.status,
    headers: {
      ...Object.fromEntries(response.headers.entries()),
      ...corsHeaders,
    },
  });
}
