# Company website and CMS

This application is the company's public website plus a small content management system (CMS) for staff. Visitors browse products and services, the project portfolio and partners, and send inquiries. Staff sign in at `/login` and manage everything under `/admin`.

Company copy, client names, partners and project results are **not** included. Wherever information is missing, the site shows a bracketed placeholder such as `[Company Name]`. See [Before launch](#before-launch).

## Stack

| Layer | Choice |
| --- | --- |
| Backend | Laravel 12, PHP 8.2+ (developed on PHP 8.5) |
| Frontend | Inertia.js 2, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Database | MySQL / MariaDB (`webnetph_db`); tests use in-memory SQLite |
| Auth | Laravel session auth from the React starter kit (no public registration) |
| Tests | Pest 3 |

The Laravel version and frontend stack were kept as they were.

## Public site

| URL | Page | Content comes from |
| --- | --- | --- |
| `/` | Home | Home page sections, featured products/services, featured projects, featured partners |
| `/about` | About | About page sections (story, mission, vision, values) and team members |
| `/products-and-services` | Categories overview | Product categories |
| `/products-and-services/{category}` | Category | Category plus its products and services |
| `/products-and-services/{category}/{item}` | Product or service detail | Product, gallery, related projects, inquiry button |
| `/portfolio` | Portfolio list | Projects. Search with `?q=`, filter with `?industry=` and `?category=` |
| `/portfolio/{project}` | Project detail | Client, industry, challenge, solution, outcome, gallery |
| `/partners` | Partners | Partners in CMS-controlled order |
| `/contact` | Contact and inquiry form | Contact page sections plus contact details from Site settings. `?product={slug}` prefills the form |
| `/privacy-policy`, `/terms`, `/{slug}` | Legal and other simple pages | Pages that use the *Legal / simple page* template |
| `/sitemap.xml`, `/robots.txt` | SEO | Generated from live content |
| `/media/{path}` | Uploaded images | Media library |

Only **live** content is shown publicly: status *Published* with a publish date that has already passed. A draft, an item scheduled for later, or a product whose category is not live returns 404 and is left out of listings and the sitemap.

## Admin CMS (`/admin`)

| Screen | What it does |
| --- | --- |
| Dashboard | Counts, new inquiries, and content awaiting publication (drafts and scheduled items) |
| Pages | System pages (Home, About, Contact, Privacy Policy, Terms) and extra simple pages. Home, About and Contact have fixed, editable sections; legal pages have a Markdown body |
| Categories, Products & services, Projects, Partners, Team | List with search, status filter, ↑/↓ reordering, publish/unpublish, preview; create/edit forms |
| Media library | Upload images (JPG, PNG, WebP, GIF), edit alt text and captions, delete |
| Inquiries | Contact-form messages with status (New, In progress, Closed) and internal notes |
| Users | Staff accounts and roles (admins only) |
| Site settings | Company name, tagline, brand colour, logos, favicon, default SEO image and description, contact details, social links, header navigation, footer (admins only) |
| Account settings (`/settings`) | Your own profile, password and appearance |

Every content form has a publishing panel:

- **Save draft**: not public.
- **Publish**: live now. Set a future date and time to **schedule** it instead.
- **Unpublish**: back to draft.
- **Preview**: renders the public page, including drafts, for signed-in staff only. Previews are marked `noindex`.

Content records store `created_by`, `updated_by`, `created_at`, `updated_at` and `published_at`.

Text fields marked "Supports Markdown" accept headings, bold, lists and links. Raw HTML is stripped and unsafe links (for example `javascript:`) are removed when the page is rendered.

### Roles

Enforced by Laravel policies in `app/Policies` and the `manage-settings` gate in `AppServiceProvider`.

| Action | Editor | Admin |
| --- | :-: | :-: |
| Create, edit, preview, publish, unpublish, reorder content | ✓ | ✓ |
| Upload media and edit alt text | ✓ | ✓ |
| Delete media they uploaded | ✓ | ✓ |
| View and update inquiries | ✓ | ✓ |
| Delete content, any media, inquiries | | ✓ |
| Create extra pages | | ✓ |
| Manage users and site settings | | ✓ |

System pages (Home, About, Contact, Privacy Policy, Terms) can be edited but not deleted, and their URLs are fixed. Suspended accounts cannot sign in and are signed out on their next request. The app always keeps at least one active admin, and admins cannot demote, suspend or delete themselves.

## Data model

New migrations are in `database/migrations/2026_12_20_*`:

| Table | Purpose |
| --- | --- |
| `users` (+ `role`, `status`, `last_login_at`) | Staff accounts. `role` is `admin` or `editor` |
| `media`, `mediables` | Uploaded images with alt text, caption, size, and generated WebP variants (480/960/1600 px). `mediables` holds ordered galleries |
| `site_settings` | Key/value JSON settings, cached and cleared on save |
| `pages` | System and simple pages. `sections` (JSON) holds the Home/About/Contact section content; the allowed fields are defined in `app/Support/PageTemplates.php` |
| `product_categories`, `products` | Products and services (`type`: product or service), grouped by category |
| `projects`, `product_project` | Portfolio projects, optionally linked to products and services |
| `partners`, `team_members` | Partners and team |
| `inquiries` | Contact-form submissions |

Every content table has `status`, `published_at`, `sort_order`, `created_by` and `updated_by`. Pages, categories, products and projects also have `meta_title`, `meta_description` and `og_image_id`.

## Inquiries

1. A visitor submits `/contact`. The form validates the fields and requires the consent checkbox.
2. Spam protection:
   - a hidden honeypot field;
   - an encrypted time token that rejects forms submitted within 3 seconds of loading;
   - a rate limit of 3 per minute and 20 per day per IP address.

   Bot submissions get a normal "thank you" response but are not stored.
3. The inquiry is saved, then an email goes to **Site settings → Send inquiries to**. If that field is empty, `MAIL_ADMIN_ADDRESS` is used. If mail fails, the inquiry is still saved and visible in the CMS.

The notification is queueable. With `QUEUE_CONNECTION=sync` (the default in `.env.example`) it is sent during the request. If you use a real queue, run a worker.

## SEO

- The server renders `<title>`, meta description, canonical URL, Open Graph and Twitter tags, and JSON-LD in `resources/views/app.blade.php`, so crawlers that do not run JavaScript still see them. React keeps them in sync on client-side navigation (`components/site/seo.tsx`).
- Each page, category, product and project can override its SEO title, description and social image. Otherwise the summary and featured image are used, then the site-wide defaults from Site settings.
- The home page outputs `Organization` and `WebSite` structured data built only from Site settings.
- `/sitemap.xml` lists live content only. `/robots.txt` blocks all crawlers unless `APP_ENV=production` (set `CMS_NOINDEX_NON_PRODUCTION=false` to change that). The same rule adds `noindex` to every page outside production.
- `/admin` responses send `X-Robots-Tag: noindex, nofollow`.

## Security and performance

- Security headers (`app/Http/Middleware/SecurityHeaders.php`): `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, plus HSTS over HTTPS.
- Uploads are checked for real image type, size (`CMS_MEDIA_MAX_KB`, default 5 MB) and dimensions (max 5000 px). SVG is rejected because it can carry scripts. Files get random names and are served by `/media/*`, which blocks path traversal, with long-lived cache headers.
- Images are served with `srcset` WebP variants, lazy loading and explicit dimensions.
- When the project folder itself is the web root (XAMPP), the root `.htaccess` sends everything except `build/` and `favicon.ico` through Laravel and denies dotfiles. Files such as `.env`, `composer.json` and `storage/` are therefore never served directly. In production, point the web root at `public/` instead.

## Local setup (XAMPP)

Prerequisites: PHP 8.2+ with `gd`, `pdo_mysql`, `mbstring` and `fileinfo`; Composer; Node 20+; MySQL or MariaDB.

```bash
composer install
npm ci
cp .env.example .env            # then edit DB_*, APP_URL, MAIL_*, CMS_ADMIN_*
php artisan key:generate

# Create the database once (utf8mb4):
#   CREATE DATABASE webnetph_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

php artisan migrate
php artisan db:seed            # first admin, site settings, system pages (safe to re-run)
php artisan db:seed --class=PlaceholderContentSeeder   # optional demo content, refuses to run in production

npm run build                  # or `npm run dev` while working on the frontend
```

The first admin comes from `CMS_ADMIN_NAME`, `CMS_ADMIN_EMAIL` and `CMS_ADMIN_PASSWORD`. If the password is empty, the seeder generates one and prints it once. Change it after the first sign-in.

Run the tests with:

```bash
php artisan test
```

## Production deployment

1. Point the web server's document root at `public/` and use HTTPS.
2. Set the environment:
   ```dotenv
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://your-domain.example
   SESSION_SECURE_COOKIE=true
   DB_DATABASE=webnetph_db
   MAIL_MAILER=smtp            # plus MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS
   MAIL_ADMIN_ADDRESS=...      # fallback inquiry recipient
   CMS_ADMIN_EMAIL=...         # first admin (used by db:seed)
   CMS_ADMIN_PASSWORD=...      # set it here or note the generated one
   ```
3. Deploy:
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci && npm run build
   php artisan migrate --force
   php artisan db:seed --force          # idempotent: skips records that already exist
   php artisan optimize                 # caches config, routes, views and events
   ```
   Do **not** run `PlaceholderContentSeeder` in production.
4. Make `storage/` and `bootstrap/cache/` writable by the web server. `php artisan storage:link` is not needed because media is served by a route.
5. If `QUEUE_CONNECTION` is not `sync`, run a worker (`php artisan queue:work`) under a process manager.
6. After changing `.env` or deploying new code, run `php artisan optimize` again.

## Before launch

- [ ] **Site settings**: real company name, tagline, logo, favicon, brand colour, contact details, map link, social links, default description and sharing image, inquiry email.
- [ ] **Pages**: replace every `[placeholder]` on Home, About and Contact. Have the Privacy Policy and Terms reviewed; the seeded text is an outline, not legal advice.
- [ ] Delete any demo content created by `PlaceholderContentSeeder`.
- [ ] Add real categories, products and services, projects, partners and team members with alt text on every image. Get client and partner approval before publishing their names or logos.
- [ ] Change the seeded admin password and create named accounts for each editor.
- [ ] Send a test inquiry and confirm the email arrives.
- [ ] Set `APP_ENV=production`, check `/robots.txt` shows `Allow`, and submit `/sitemap.xml` to search engines.

## Where things live

| Area | Location |
| --- | --- |
| Public controllers | `app/Http/Controllers/Site` |
| Admin controllers | `app/Http/Controllers/Admin` (`ContentResourceController` is the shared base) |
| Publishing logic | `app/Models/Concerns/Publishable.php` |
| Page section schemas | `app/Support/PageTemplates.php` |
| Site settings | `app/Support/SiteSettings.php` |
| SEO helpers | `app/Support/Seo.php`, `resources/views/app.blade.php`, `resources/js/components/site/seo.tsx` |
| Public React pages | `resources/js/pages/site`, components in `resources/js/components/site` |
| Admin React pages | `resources/js/pages/admin`, components in `resources/js/components/admin` |
| Config | `config/cms.php` |
| Tests | `tests/Feature/Site`, `tests/Feature/Admin` |
