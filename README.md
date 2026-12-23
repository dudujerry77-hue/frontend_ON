# Dasenter store website: Frontend, Verified Reconnect ON

A shop website with **no server**, connected to Dasenter with the **Frontend SDK**, for a store whose **Verified Reconnect is ON**. Orders are sent to your WhatsApp.

## Your shop

Open `products.js` and put in your shop name, WhatsApp number (country code + number, digits only) and your products. Every product needs its own `sku` (a short code you choose, e.g. `JOLLOF-01`).

## Connect to Dasenter

These are the steps Dasenter shows under **Integrations → Frontend SDK → Connect your website**:

1. **Step 1: Copy the installation code** that Dasenter shows (generate a public key first if asked).
2. **Step 2: Paste it before `</body>`.** In `index.html` it already sits there, marked "Dasenter installation code". Paste Dasenter's code over it, or put your Store ID and public key in place of `YOUR_STORE_ID` and `YOUR_PUBLIC_KEY`.
3. **Step 3: On each product page, call `Dasenter.trackProduct({ sku, name, price, currency, imageUrl })`.** Already done: every product has its own page (`#/product/<sku>`), and opening it reports the product.
4. **Step 4: Reported products show up under "Detected from your website"** on Dasenter's Products page. Review and confirm each one there. After that, the price and stock you set in Dasenter show on the website.

Keep the code in `index.html` as plain text, because Dasenter reads it there. Use only the public key (`nx_public_…`), never a secret key (`nx_live_…`).

Then, on the same Dasenter page:

5. **Monitoring URL:** enter your website address and save.
6. **Prove you control this website:** open `.well-known/dasenter-verify.txt` in this folder and replace its text with the code Dasenter shows. Nothing else goes in the file.
7. **Verify Connection:** it checks your website, the proof file, the script, Store ID, public key and API base, then sends test product and error reports and a catalog request. None of them creates real data.

## Put it online (GitHub Pages)

**Settings → Pages →** Source "Deploy from a branch", branch `main`, folder `/ (root)`. The site appears at `https://<username>.github.io/<repo-name>/`. On a free GitHub account the repository must be public for Pages.

The proof file must be at the root of your address (`https://<address>/.well-known/dasenter-verify.txt`). A Pages project site lives under `/<repo-name>/`, so for this check use your own domain (Settings → Pages → Custom domain), a repository named `<username>.github.io`, or Netlify/Cloudflare Pages.
