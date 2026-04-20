# Shopify OAuth Helper

A small local tool to generate Shopify API access tokens via OAuth. Input your app credentials, authorize through Shopify, and get a ready-to-copy `.env` block.

## Setup

1. Go to your [Shopify Partners dashboard](https://partners.shopify.com)
2. Click on your app → **App setup** (or Configuration)
3. Under **Allowed redirection URL(s)**, add:
   ```
   http://localhost:3456/callback
   ```
4. Save

## Run

```bash
npm install
npm start
```

Open [http://localhost:3456](http://localhost:3456) and fill in your shop domain, client ID, client secret, and scopes.

After authorizing, you'll get output like:

```
SHOPIFY_SHOP=yourstore.myshopify.com
SHOPIFY_API_KEY=your_client_id
SHOPIFY_API_SECRET=your_client_secret
SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
SHOPIFY_SCOPES=read_products,write_products
```

Copy it straight into your `.env` file.
