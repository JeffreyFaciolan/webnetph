# Sports Coach Platform Development Phases

This guide adapts `sports-coach-development-plan.md` to the existing project stack:

- Laravel 12
- Inertia React 2
- Tailwind CSS 4
- Existing custom admin/dashboard UI
- MySQL database `coaching_db`

MoonShine and Blade admin screens are intentionally out of scope. Public pages, coach dashboards, and admin operations should use the application patterns already present in this repository.

## Delivery Rule

Build the smallest complete business path first, then expand it:

1. A coach registers and receives a draft profile with trial access.
2. The coach completes and publishes a public profile.
3. A guest finds the coach and books a slot.
4. The coach confirms/completes the booking.
5. The guest submits one verified review.
6. Admin manages coaches, bookings, reviews, subscriptions, and settings.

Each phase must leave the app runnable, migratable, seeded, and covered by focused tests.

## Phase 1: Identity, Roles, and Coach Onboarding

### Goal

Turn the generic user system into a sports-coach platform foundation.

### Work

- Point local configuration at `coaching_db`.
- Add user role and status values for admin and coach accounts.
- Add a `coach_profiles` table related one-to-one with `users`.
- Create a draft coach profile during public registration.
- Start a 30-day coach trial at registration.
- Require email verification before coach-only pages.
- Add coach and admin route middleware.
- Seed an admin and a demo coach.
- Add tests for registration, profile creation, trial creation, and route boundaries.

### Exit Criteria

- New registration creates a coach user and draft coach profile.
- Coach users cannot access admin-only routes.
- Non-coaches cannot access coach-only routes.
- Admin users retain admin access.
- Phase 1 tests pass.

## Phase 2: Profile, Sports, and Services

### Goal

Let coaches build a complete public profile.

### Work

- Add `sports`, `coach_sport`, and `coach_services`.
- Add profile editing screens in Inertia React.
- Add sport selection, services/rates, profile slug management, and publish controls.
- Validate profile completeness before publishing.
- Add upload validation for profile images and payment QR images.
- Add policies for all coach-owned writes.

### Exit Criteria

- Coaches can update only their own profile, sports, services, and images.
- Published profiles have unique public slugs and required profile data.
- Draft profiles are hidden from public pages.

## Phase 3: Public Directory and Coach Profile Pages

### Goal

Make published coaches discoverable without guest accounts.

### Work

- Build `/coaches` directory search and filters.
- Build `/coach/{slug}` public profile pages.
- Add public profile SEO fields and canonical URLs.
- Display sports, services, availability summary, payment methods, and reviews.

### Exit Criteria

- Guests can browse, filter, and inspect published coaches.
- Suspended, draft, or hidden profiles do not appear publicly.

## Phase 4: Availability and Guest Bookings

**Status:** Implemented in Phase 4 with recurring weekly availability, blocked dates, public booking requests, guest token management, coach booking status actions, demo seed data, and focused Pest coverage.

### Goal

Deliver the first complete booking workflow.

### Work

- Add availability, blocked dates, bookings, and booking status logs.
- Create a booking service for slot validation and conflict checks.
- Add guest booking form and secure guest management token.
- Add coach booking list/detail/actions.
- Add booking notifications and rate limits.

### Exit Criteria

- Guests can book available slots without accounts.
- Conflicting, blocked, or invalid slots are rejected server-side.
- Coaches can manage only their own bookings.

## Phase 5: Verified Reviews

**Status:** Implemented with completed-booking review invitations, one-review-per-booking enforcement, guest token submission, coach replies, admin moderation, public approved-review display, and focused Pest coverage.

### Goal

Allow trustworthy reviews tied to completed bookings.

### Work

- Add `coach_reviews` and `review_reports` foundation tables.
- Generate review invitations when confirmed bookings move to completed.
- Enforce one review per booking in code and the database.
- Add secure public review-token pages for guest submissions.
- Add coach review management with reply dialogs.
- Add admin review moderation with searchable table and dialogs.
- Display only approved reviews on public coach profile pages.

### Exit Criteria

- Only completed bookings can receive reviews.
- Each booking can produce exactly one review.
- Guests can submit each review token only once.
- Coaches can reply only to their own submitted reviews.
- Admin can approve, hide, or return reviews to pending with moderation notes.
- Public coach profiles show approved reviews only.

## Phase 6: Subscriptions and Manual Payments

**Status:** Implemented with seeded subscription plans/payment methods, coach proof uploads, protected proof viewing, admin approval/rejection, subscription activation, plan/payment snapshots, public access expiry checks, and focused Pest coverage.

### Goal

Implement trial and manually verified subscription access.

### Work

- Add subscription plans, platform payment methods, coach payments, and coach subscriptions.
- Seed Starter Monthly, Coach Quarterly, Coach Annual, Bank Transfer, and GCash records.
- Add coach billing page for plan selection and payment proof uploads.
- Store proof files in protected local storage and serve them only to admins or the owning coach.
- Add admin payment review table with approve/reject dialogs.
- Preserve plan and payment method snapshots on every submitted payment.
- Create paid subscription access only when an admin approves a pending payment.
- Require active trial or approved subscription for public coach visibility and profile publishing.

### Exit Criteria

- Pending proof never activates paid access.
- Admin approval creates paid access with verifier metadata.
- Rejected payments preserve history and do not create subscriptions.
- Expired coach profiles are hidden publicly until subscription access is active.

## Phase 7: Admin Operations and Reports

### Goal

Give administrators operational control and traceability.

### Work

- Build Inertia admin screens for coaches, sports, bookings, reviews, subscriptions, payments, reports, settings, and activity logs.
- Add search, filters, pagination, badges, and confirmation actions.
- Add suspension, restoration, trial extension, payment approval, and review moderation.

### Exit Criteria

- Admin can operate the platform without direct database edits.
- Financial, moderation, and suspension actions are auditable.

## Phase 8: Notifications, Scheduler, and Production Hardening

### Goal

Prepare the app for reliable shared-hosting deployment.

### Work

- Finish responsive email notifications.
- Add scheduled booking, trial, and subscription reminders.
- Add reminder idempotency fields.
- Add request throttles to auth, booking, review, payment, and token endpoints.
- Verify storage, mail, cached config/routes/views, backups, and production asset serving.

### Exit Criteria

- `php artisan schedule:run` can be configured in cron.
- Production does not require a Node.js runtime.
- Security and authorization tests pass.
