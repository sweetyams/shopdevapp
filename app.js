const express = require('express');
const crypto = require('crypto');
const https = require('https');
const app = express();
app.use(express.urlencoded({ extended: true }));

let config = {};

app.get('/', (req, res) => res.send(`
  <h2>Shopify OAuth Helper</h2>
  <details open style="background:#fffbe6;border:1px solid #e2c44d;padding:12px;margin-bottom:16px;border-radius:4px">
    <summary><strong>Setup (do this first)</strong></summary>
    <ol>
      <li>Go to your <a href="https://partners.shopify.com" target="_blank">Shopify Partners dashboard</a></li>
      <li>Click on your app → <strong>App setup</strong> (or Configuration)</li>
      <li>Under <strong>Allowed redirection URL(s)</strong>, add:<br><code>http://localhost:3456/callback</code></li>
      <li>Save, then fill out the form below</li>
    </ol>
  </details>
  <form method="POST" action="/start">
    <label>Shop domain (e.g. mystore.myshopify.com):</label><br>
    <input name="shop" style="width:350px" required><br><br>
    <label>Client ID (API Key):</label><br>
    <input name="clientId" style="width:350px" required><br><br>
    <label>Client Secret:</label><br>
    <input name="clientSecret" type="password" style="width:350px" required><br><br>
    <label>Scopes (optional, comma-separated):</label><br>
    <input name="scopes" placeholder="e.g. read_products,write_products" style="width:350px"><br><br>
    <button type="submit">Start OAuth</button>
  </form>
`));

app.post('/start', (req, res) => {
  const shop = req.body.shop.trim();
  const clientId = req.body.clientId.trim();
  const clientSecret = req.body.clientSecret.trim();
  const scopes = req.body.scopes.trim();
  const nonce = crypto.randomBytes(16).toString('hex');
  config = { shop, clientId, clientSecret, scopes, nonce };
  const redirect = `http://localhost:3456/callback`;
  let url = `https://${shop}/admin/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirect)}&state=${nonce}`;
  if (scopes) url += `&scope=${scopes}`;
  res.redirect(url);
});

app.get('/callback', (req, res) => {
  const { code, state, hmac, shop } = req.query;
  if (state !== config.nonce) return res.status(403).send('State mismatch');

  // Verify HMAC
  const params = Object.keys(req.query).filter(k => k !== 'hmac').sort()
    .map(k => `${k}=${req.query[k]}`).join('&');
  const digest = crypto.createHmac('sha256', config.clientSecret).update(params).digest('hex');
  if (digest !== hmac) return res.status(403).send('HMAC validation failed');

  // Exchange code for token
  const postData = JSON.stringify({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code
  });

  const request = https.request({
    hostname: config.shop,
    path: '/admin/oauth/access_token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': postData.length }
  }, (response) => {
    let body = '';
    response.on('data', d => body += d);
    response.on('end', () => {
      const { access_token, scope } = JSON.parse(body);
      const envBlock = `SHOPIFY_SHOP=${config.shop}\nSHOPIFY_API_KEY=${config.clientId}\nSHOPIFY_API_SECRET=${config.clientSecret}\nSHOPIFY_ACCESS_TOKEN=${access_token}\nSHOPIFY_SCOPES=${scope}`;
      res.send(`
        <h2>OAuth Complete!</h2>
        <p>Copy this into your <code>.env</code> file:</p>
        <textarea id="env" rows="7" cols="70" readonly style="font-family:monospace">${envBlock}</textarea><br><br>
        <button onclick="navigator.clipboard.writeText(document.getElementById('env').value).then(()=>this.textContent='Copied!')">Copy to Clipboard</button>
      `);
    });
  });
  request.write(postData);
  request.end();
});

app.listen(3456, () => console.log('Open http://localhost:3456'));
