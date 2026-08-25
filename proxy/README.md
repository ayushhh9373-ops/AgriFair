# AgriFair KrishiBot - ₹0 Serverless Cloudflare Proxy Setup

This folder contains the serverless edge proxy for KrishiBot. It forwards chat requests to the Google Gemini API (Free Tier) while keeping your `GEMINI_API_KEY` 100% private and protected from public GitHub repositories.

---

## ⚡ Quick 2-Minute Setup via Cloudflare Web Dashboard (Zero CLI needed)

1. **Create a Free Cloudflare Account** (if you don't have one):
   - Go to [cloudflare.com](https://dash.cloudflare.com/) (100% free, no credit card required).

2. **Create a Worker**:
   - In the Cloudflare Dashboard, go to **Compute (Workers & Pages)** > **Create application** > **Create Worker**.
   - Name it `agrifair-krishibot-proxy` and click **Deploy**.

3. **Paste the Worker Code**:
   - Click **Edit code**.
   - Copy the entire contents of [`proxy/worker.js`](worker.js) and paste it into the Cloudflare code editor (replacing default code).
   - Click **Deploy** (top-right).

4. **Add your Gemini API Key as an Encrypted Secret**:
   - Go back to your Worker's **Settings** tab > **Variables and Secrets**.
   - Click **Add** under *Secrets*.
   - Name: `GEMINI_API_KEY`
   - Value: *(Paste your Gemini API key from Google AI Studio)*
   - Click **Save and Deploy**.

5. **Copy your Worker URL**:
   - On the Worker overview page, copy your Worker URL (e.g. `https://agrifair-krishibot-proxy.<your-subdomain>.workers.dev`).
   - In `index.html` (and `public/index.html`), set `CHAT_PROXY_URL` to your Worker URL.

---

## 💻 Alternative: Deploy via Wrangler CLI

If you prefer using the command line:

```bash
cd proxy

# 1. Login to Cloudflare
npx wrangler login

# 2. Add your Gemini API key as a secret
npx wrangler secret put GEMINI_API_KEY
# (Enter your Gemini key when prompted)

# 3. Deploy the worker
npx wrangler deploy
```

---

## 🔒 Security & Free Tier Guarantees
- **Cost**: ₹0 forever (Cloudflare free plan gives 100,000 requests/day).
- **GitHub Safety**: No API keys are stored in source code.
- **Client Safety**: The browser never sees the `GEMINI_API_KEY`.
