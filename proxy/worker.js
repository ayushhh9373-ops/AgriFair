/**
 * AgriFair - KrishiBot Cloudflare Worker Edge Proxy
 * 
 * Secure, zero-cost (100,000 req/day free) serverless proxy that forwards
 * chat requests to the Google Gemini API while keeping GEMINI_API_KEY
 * completely hidden in Cloudflare encrypted environment variables.
 */

export default {
  async fetch(request, env, ctx) {
    // Standard CORS headers for frontend communication
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    };

    // Handle preflight CORS requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Health check endpoint
    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({ status: 'ok', service: 'AgriFair KrishiBot Proxy' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (request.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed. Use POST.' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validate that GEMINI_API_KEY secret is configured in Cloudflare
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured in worker environment variables.',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    try {
      const body = await request.json();
      const { contents, systemInstruction } = body;

      if (!contents || !Array.isArray(contents)) {
        return new Response(
          JSON.stringify({ error: 'Invalid request payload: "contents" array is required.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const model = env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
      const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const geminiPayload = {
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        },
      };

      if (systemInstruction) {
        geminiPayload.systemInstruction = {
          parts: [{ text: systemInstruction }],
        };
      }

      const geminiResponse = await fetch(geminiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(geminiPayload),
      });

      const geminiData = await geminiResponse.json();

      return new Response(JSON.stringify(geminiData), {
        status: geminiResponse.status,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({
          error: 'Proxy execution error',
          message: err.message || 'Internal error occurred',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  },
};
