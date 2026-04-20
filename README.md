# Shopify OAuth Helper

Generate Shopify API access tokens via OAuth. Input your app credentials, authorize, and get a `.env`-ready output with one click.

## Prerequisites

1. Go to your [Shopify Partners dashboard](https://partners.shopify.com)
2. Select your app → **App setup** (or Configuration)
3. Add `http://localhost:3456/callback` to **Allowed redirection URL(s)**
4. Save

## Usage

```bash
npm install
npm start
```

Open [http://localhost:3456](http://localhost:3456), enter your shop domain and app credentials, then click **Start OAuth**.

After authorizing, you'll get a copyable `.env` block:

```
SHOPIFY_SHOP=yourstore.myshopify.com
SHOPIFY_API_KEY=your_client_id
SHOPIFY_API_SECRET=your_client_secret
SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
SHOPIFY_SCOPES=read_products,write_products
```

Scopes are optional — leave blank to use whatever your app is configured for in the Partners dashboard.
