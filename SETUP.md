# Adv. Sarfraz Khan website: Vercel setup

The website is `index.html` plus the `img` folder. The `api` folder holds two small Vercel functions:
- `api/chat.js`: the AI assistant (keeps the AI key private)
- `api/book.js`: optional branded booking email via Resend

## 1. Deploy
1. Put these files in the GitHub repository (they are already at the top level of this folder).
2. Go to https://vercel.com/new, click **Import** next to the repository, leave every setting as it is (Framework Preset: **Other**, no build command), and click **Deploy**.
3. Every change pushed to GitHub redeploys the site automatically.

## 2. Booking emails
Each booking request is sent three ways at once; it counts as sent if any one works:
1. **FormSubmit**, straight to the lawyer's inbox (**advmsk.legal@gmail.com**, changeable on `/admin` → Bookings).
   The very first booking makes FormSubmit email that inbox an **"Activate Form"** message. Open it (check Spam) and click **Activate** once. After that every booking arrives directly.
2. **Web3Forms** copy, sent to the email address the Web3Forms key was created with. To send this copy to the lawyer too, create a free key at https://web3forms.com with **advmsk.legal@gmail.com** and paste it on `/admin` → Bookings (or leave it empty to turn it off).
3. Optional branded email via **Resend** (`api/book.js`): add `RESEND_API_KEY` under **Project → Settings → Environment Variables** and redeploy.

Test: submit the form once on the live site and check the inbox (and Spam the first time).

## 3. AI assistant
1. Create an API key at https://console.anthropic.com (set a monthly spend limit under Billing).
2. In Vercel: **Project → Settings → Environment Variables**, add `ANTHROPIC_API_KEY` = the key, then **Deployments → ⋯ → Redeploy**.
3. Without the key, the chat still works using its built-in answers.
The key is never placed in `index.html`, so visitors cannot see it.

## 4. Connect the client's domain
1. In Vercel open the project, then **Settings → Domains**, type the domain (for example `sarfrazkhan.com`) and click **Add**. Choose the option that also adds `www` and redirects one to the other.
2. Vercel then shows the DNS records to create. Log in where the domain was bought (GoDaddy, Namecheap, Hostinger, etc.), open **DNS settings**, and add exactly the records Vercel shows. They are usually:
   - **A** record, Host/Name `@`, Value `76.76.21.21`
   - **CNAME** record, Host/Name `www`, Value `cname.vercel-dns.com`
   Delete any old **A** record for `@` or **CNAME** for `www` that point somewhere else (for example a "parked" page).
   (Alternative: switch the domain's nameservers to the ones Vercel lists, then Vercel manages everything.)
3. Wait a few minutes (sometimes up to a few hours). When Vercel shows **Valid Configuration**, the site is live on the domain with HTTPS turned on automatically.

## Changing what the assistant knows
- The AI briefing is the `SYSTEM` text in `api/chat.js`.
- The built-in fallback answers are the `FAQB` list near the bottom of `index.html`.

## Privacy note
Visitors' chat messages are sent to Anthropic (the AI provider) to generate answers. Mention this in the site's privacy notice, and remind visitors not to share sensitive details in the chat.

## 5. SEO admin page (/admin)
Open `https://<your-site>/admin` and sign in with the password stored in Vercel as `ADMIN_PASSWORD`
(**Project → Settings → Environment Variables**; change it there any time, then redeploy).

From the admin page you can edit, without touching code:
- Google title, meta description and keywords (with length meters and a live Google preview)
- Social sharing title, description and image (WhatsApp / Facebook / LinkedIn / X preview)
- Business info added as schema.org structured data (name, address, phone, hours, languages)
- Google Search Console and Bing verification codes, Google Analytics 4 ID
- Whether search engines may index the site, and extra code for the `<head>`

How it works:
- Settings are saved as one JSON file in a private **Vercel Blob** store (`BLOB_READ_WRITE_TOKEN`, added automatically when the store is connected to the project).
- `vercel.json` sends `/` to `api/render.js`, which inserts the saved tags between `<!--SEO:START-->` and `<!--SEO:END-->` in `index.html`, so search engines see them in the HTML. Changes appear within about a minute.
- `/robots.txt` and `/sitemap.xml` are generated from the same settings.
- When the client's domain is connected, update **Website address** in the admin so canonical links, the sitemap and share links use it.
