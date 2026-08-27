# Sports Coach Platform Development Plan

This guide converts `laravel-sports-coach-listing-prompt.md` into an implementation sequence.

## Architecture Decision

Use a normal Laravel application as the product. Install MoonShine 4.x into it for the admin panel and reusable UI components. Keep public pages and the coach dashboard as application-owned Blade views so the platform is not coupled to MoonShine's admin URLs or authentication screens.

Recommended stack:

- Laravel 12 or the newest Laravel version supported by the hosting PHP version
- PHP 8.2+
- MySQL 8 or compatible MySQL hosting
- Blade, Tailwind CSS, Alpine.js, and Vite during development/build only
- MoonShine 4.x for admin resources and optional UI components
- Laravel policies, form requests, notifications, scheduler, storage, and queues only where practical
- QR code package compatible with the selected Laravel version

The current `coach-moon` repository is the MoonShine monorepo. It is not the application skeleton. Create the Laravel application in a separate project directory or repository, then install this package from Packagist or configure a local Composer repository during development.

## Delivery Strategy

Build the smallest complete booking loop first:

1. A coach registers and publishes a profile.
2. A guest finds the profile and books an available slot.
3. The coach confirms and completes the booking.
4. The guest submits one verified review.
5. Admin manages coaches, bookings, reviews, and subscriptions.

Do not begin with every dashboard screen. Each phase must leave the application runnable and testable.

## Phase 0: Project Bootstrap

### Goal
Create a deployable Laravel foundation and confirm MoonShine works in the target environment.

### Work

- Create the Laravel application and configure MySQL.
- Install authentication scaffolding supporting Blade, email verification, password reset, and logout.
- Install MoonShine 4.x and run `php artisan moonshine:install`.
- Configure `.env.example`, app URL, mail, database, filesystem, and timezone.
- Configure Vite, Tailwind, and Alpine for local development.
- Add base Blade layouts for public, coach, and admin areas.
- Add a health route and a basic feature test.
- Set the document root to `public/` in the deployment target.

### Exit Criteria

- `php artisan migrate` succeeds on a clean MySQL database.
- Login, logout, password reset, and email verification render in Blade.
- MoonShine loads at the configured admin path.
- `npm run build` succeeds locally.
- `php artisan test` has a passing smoke test.

## Phase 1: Identity, Roles, and Authorization

### Goal
Establish the two authenticated roles without exposing admin registration.

### Data

- Extend `users` with `role` and `status`.
- Add `UserRole` and `UserStatus` enums.
- Add a `coaches` table related one-to-one with `users`, or use a profile model if the chosen design keeps coach identity in `users`.

### Work

- Implement coach registration with terms/privacy consent.
- Create the coach record and default draft profile in a transaction.
- Start the 30-day trial at registration.
- Seed the first admin account; do not add public admin registration.
- Add role middleware and policies.
- Configure separate coach and admin route groups.
- Add tests proving coach/admin boundaries.

### Exit Criteria

- A new coach is verified before protected coach actions are available.
- A coach cannot access admin routes or another coach's records.
- Admin can access the admin panel.
- Registration always creates a draft profile and trial.

## Phase 2: Core Domain and Database

### Goal
Create the normalized data model required by later features.

### Tables

- `coach_profiles`
- `sports` and `coach_sport`
- `coach_services`
- `coach_links`
- `coach_payment_methods`
- `coach_availability`
- `coach_blocked_dates`
- `bookings`
- `booking_status_logs`
- `reviews`
- `review_reports`
- `subscription_plans`
- `subscriptions`
- `subscription_payments`
- `platform_payment_methods`
- `activity_logs`

Use UUIDs or random public tokens for guest-facing operations. Add foreign keys, unique constraints, and indexes as each migration is introduced.

### Work

- Create enums for profile, booking, review, payment, and subscription statuses.
- Define Eloquent relationships, casts, factories, and seeders.
- Store payment and plan snapshots on payment records.
- Add audit logging for important state changes.
- Define deletion behavior explicitly; preserve financial and moderation history.

### Exit Criteria

- A fresh database can be seeded with fake but coherent development data.
- Database constraints enforce one review per booking and unique coach slugs.
- Models expose the relationships needed by controllers and services.

## Phase 3: Coach Profile Management

### Goal
Let coaches create a complete, safe public profile.

### Work

- Build coach dashboard navigation and layout in Blade.
- Add profile, sports, services/rates, social links, and customer payment QR screens.
- Add Form Requests and policies for every write action.
- Validate image uploads, randomize filenames, and use the public disk.
- Add predefined theme settings with contrast-safe choices.
- Generate the public slug and reserve system slugs.
- Add profile preview and draft/published/hidden states.
- Generate a profile QR code from the canonical public URL.

### Exit Criteria

- Coach can edit only their own profile and related records.
- A draft profile is not publicly visible.
- A published profile has valid required information and responsive Blade rendering.
- Uploaded files cannot be executed or addressed by their original filename.
- Profile QR points to the current public URL.

## Phase 4: Public Website and Directory

### Goal
Make coaches discoverable without guest accounts.

### Routes

- `/`
- `/coaches`
- `/{coachSlug}` or `/coach/{coachSlug}`

Use a reserved-slug list and choose `/coach/{slug}` initially if collision risk makes root-level slugs inconvenient.

### Work

- Build the landing page, sport browsing, directory search, filters, sorting, and pagination.
- Build the public coach profile with SEO title, description, OpenGraph tags, canonical URL, and sitemap support if practical.
- Display only published, non-suspended, visibility-eligible profiles.
- Show services, availability summary, links, payment QR, profile QR, and verified reviews.
- Add responsive states for empty results, unavailable profiles, and missing images.

### Exit Criteria

- Guests can find and inspect coaches without authenticating.
- Directory filters use validated query parameters and pagination.
- Guest/private booking data is never rendered publicly.
- Public pages work after frontend assets have been compiled and do not require Node.js at runtime.

## Phase 5: Availability and Guest Booking

### Goal
Deliver the first complete business workflow.

### Work

- Create a `BookingService` that validates slots, blocked dates, service duration, participant limits, and conflicts.
- Build guest booking form with server-side validation and rate limiting.
- Generate a random guest management token; never authorize by sequential ID alone.
- Add booking status transitions: pending, confirmed, completed, cancelled, declined, no-show.
- Add coach booking list/detail/actions with ownership policies.
- Record status history and timestamps.
- Send booking-created, confirmed, declined, cancelled, and reminder notifications.
- Add secure guest management page at `/booking/manage/{token}`.

### Exit Criteria

- A guest can book without an account.
- Invalid, blocked, or conflicting slots are rejected server-side.
- Coach can manage only their own bookings.
- Guest can view and cancel only through a valid token and allowed state.
- Booking emails contain no secrets other than the intended management token.

## Phase 6: Verified Reviews

### Goal
Allow trustworthy reviews tied to completed bookings.

### Work

- Create a `ReviewService` and review invitation notification.
- Generate a random, expirable review token when a booking becomes completed.
- Derive coach and booking from the token; never accept them as trusted browser input.
- Require completed booking, matching guest email, valid token, and no existing review.
- Enforce one review per booking in application logic and the database.
- Add coach replies and reports without allowing coaches to edit or delete guest content.
- Add admin moderation and audit events.

### Exit Criteria

- Random visitors cannot create reviews.
- A pending or cancelled booking cannot create a review.
- A completed booking can create exactly one review.
- Published reviews show a verified-booking indicator.
- Admin can hide and restore reviews with an audit trail.

## Phase 7: Subscriptions and Manual QR Payments

### Goal
Implement trial access and manual payment verification without making approval a blocker.

### Work

- Add subscription plan and platform payment method management in MoonShine.
- Create `SubscriptionService` and `PaymentVerificationService`.
- Start every new coach with a 30-day trial.
- Allow one active pending payment per coach/plan and prevent duplicate references.
- Store proof files securely and preserve rejected payment records.
- Set subscription to `payment_pending` with provisional access when submitted.
- Require explicit admin approval to create paid subscription access.
- Reject with a reason and recalculate access from trial/previous subscription state.
- Store plan name, price, duration, and payment method snapshots.
- Add trial/subscription expiry checks and reminder notifications.
- Add reports that count approved payments only.

### Exit Criteria

- Uploading proof never permanently activates a paid subscription.
- Pending payments provide only the defined temporary access.
- Approval sets correct dates and verifier metadata.
- Rejection removes paid extension and notifies the coach.
- Duplicate payment references and abusive submissions are blocked or rate-limited.

## Phase 8: Admin Operations and Reporting

### Goal
Give administrators complete operational control and traceability.

### MoonShine Resources

- Coaches
- Sports
- Bookings
- Reviews
- Subscription plans
- Pending payments
- Payment methods
- Activity logs
- Settings

### Work

- Add filters, search, pagination, status badges, and confirmation actions.
- Add coach suspension/restoration and profile visibility controls.
- Add trial extension and subscription date adjustment with audit records.
- Add payment approval/rejection screens with proof preview.
- Add reports for coaches, subscriptions, revenue, bookings, reviews, and popular sports.
- Ensure all financial changes preserve history rather than overwriting transactions.

### Exit Criteria

- Admin can operate the platform without direct database edits.
- Every privileged financial, moderation, and suspension action is auditable.
- Revenue reports include approved payments only.
- Admin actions require authorization and confirmation where destructive or financial.

## Phase 9: Notifications, Scheduler, and Production Hardening

### Goal
Make the platform reliable on normal Hostinger hosting.

### Work

- Finish responsive HTML mail with text fallbacks.
- Add scheduled trial, subscription, and booking reminders.
- Record reminder timestamps or idempotency keys to prevent duplicates.
- Prefer database queue or synchronous delivery where Hostinger does not provide workers; document the selected mode.
- Add request throttling to login, booking, reviews, payment submissions, and token endpoints.
- Review CSRF, XSS, file validation, authorization, mass assignment, and private data exposure.
- Add backup guidance and log monitoring.
- Compile frontend assets before deployment; production must serve static assets without Node.js.

### Exit Criteria

- `php artisan schedule:run` can be configured in Hostinger cron.
- SMTP delivery is verified in staging.
- No application runtime path requires a Node.js process.
- Production configuration is cached and debug mode is disabled.
- Security and authorization tests pass.

## Test Plan by Milestone

Run focused tests after each phase and the full suite before release.

- Foundation: authentication, email verification, smoke rendering
- Roles: admin/coach access and ownership policies
- Profiles: validation, uploads, slugs, draft visibility
- Directory: search, filters, pagination, SEO response
- Booking: valid/invalid slots, conflicts, tokens, status transitions
- Reviews: completed-booking rule, matching email, single-use/expiry, uniqueness
- Subscriptions: trial, pending access, approval, rejection, duplicate references
- Admin: moderation, suspension, audit logging, approved-revenue calculation
- Production: mail, scheduler idempotency, storage, cached config/routes/views

Useful commands:

```bash
php artisan test
php artisan migrate:fresh --seed
php artisan route:list
php artisan schedule:list
npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## Recommended First Sprint

Start with Phase 0 and the smallest slice of Phases 1-3:

1. Create the Laravel application and install MoonShine.
2. Add authentication, roles, coach creation, and 30-day trial fields.
3. Add coach profile, sport, service, and slug migrations.
4. Build coach profile editing with policies and upload validation.
5. Build one published public coach profile.
6. Seed one admin, one coach, one sport, and one service.
7. Add tests for registration, ownership, publishing, and public visibility.

The first meaningful demo should be: a coach registers, completes a profile, publishes it, and a guest can view the page. Booking should follow only after that path is stable.

## Deployment Checklist

- PHP 8.2+ and required extensions enabled
- MySQL database created and credentials configured
- `APP_KEY` generated and `APP_DEBUG=false`
- `APP_URL` points to production HTTPS URL
- SMTP credentials configured in `.env`
- `composer install --no-dev --optimize-autoloader`
- Frontend assets compiled and uploaded
- `php artisan migrate --force`
- `php artisan storage:link`
- `php artisan config:cache`
- `php artisan route:cache`
- `php artisan view:cache`
- Cron configured for `php /path/to/project/artisan schedule:run`
- Public document root points to Laravel `public/`
- Storage, cache, and log directories writable
- Admin account created securely
- Mail, uploads, booking tokens, review tokens, and payment approval tested in production-like staging
