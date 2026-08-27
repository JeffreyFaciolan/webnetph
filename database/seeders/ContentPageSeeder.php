<?php

namespace Database\Seeders;

use App\Models\ContentPage;
use Illuminate\Database\Seeder;

class ContentPageSeeder extends Seeder
{
    /**
     * Seed editable public pages for the CMS.
     */
    public function run(): void
    {
        $pages = [
            [
                'title' => 'Home',
                'slug' => ContentPage::SLUG_HOME,
                'nav_label' => 'Home',
                'hero_title' => 'Find the right sports coach and book training faster.',
                'hero_subtitle' => 'Browse local coach profiles, compare services by sport, and request available sessions without creating a guest account.',
                'excerpt' => 'A simple public booking path for athletes, parents, teams, and independent coaches.',
                'body' => "The Sports Coach Platform helps guests discover published coach profiles, review sports and services, and send booking requests from public availability. Coaches can manage their profile, services, weekly schedule, blocked dates, and booking statuses from their dashboard.\n\nThe platform is being built in phases so discovery, booking, reviews, subscriptions, and admin operations can grow from a reliable Laravel and Inertia foundation.",
                'sort_order' => 1,
            ],
            [
                'title' => 'About',
                'slug' => ContentPage::SLUG_ABOUT,
                'nav_label' => 'About',
                'hero_title' => 'A practical platform for local sports coaching.',
                'hero_subtitle' => 'Sports Coach Platform connects coach profiles, public discovery, availability, bookings, and future review workflows in one place.',
                'excerpt' => 'Learn how the platform supports coaches, athletes, parents, and clubs.',
                'body' => "Sports Coach Platform is designed for independent coaches and small coaching operations that need a clear public presence and a manageable booking workflow. Coaches can publish their profile, list sports and services, define availability, and handle incoming requests.\n\nGuests can browse coaches without an account, compare services, and request a session through a coach profile. Admin tools continue to expand around access, content, bookings, reviews, subscriptions, and platform settings.",
                'sort_order' => 2,
            ],
            [
                'title' => 'Contact',
                'slug' => ContentPage::SLUG_CONTACT,
                'nav_label' => 'Contact',
                'hero_title' => 'Questions about coaching, bookings, or partnerships?',
                'hero_subtitle' => 'Use the platform inquiry form on the home page or browse coaches directly to request a session.',
                'excerpt' => 'Reach out about coach onboarding, club use, or general platform support.',
                'body' => "For session-specific requests, open a public coach profile and use the booking form attached to that coach's active services and availability.\n\nFor broader questions about joining as a coach, club coordination, partnerships, or platform support, use the platform inquiry form on the home page and include the sport, age group, or service area you are asking about.",
                'sort_order' => 3,
            ],
            [
                'title' => 'Privacy',
                'slug' => ContentPage::SLUG_PRIVACY,
                'nav_label' => 'Privacy',
                'hero_title' => 'Privacy notice for coach discovery and bookings.',
                'hero_subtitle' => 'Guest and coach information is collected so the platform can process inquiries, booking requests, and account access.',
                'excerpt' => 'The system stores submitted profile, inquiry, and booking information for platform operations.',
                'body' => "The platform collects information submitted through registration, profile editing, inquiry forms, and booking request forms. This may include names, contact details, sport interests, service notes, booking times, and coach profile content.\n\nAuthorized users use this information to manage coach profiles, respond to inquiries, process booking requests, and maintain platform operations. Guest booking management uses private tokens so guests can view or cancel their own booking without creating an account.",
                'sort_order' => 4,
            ],
        ];

        foreach ($pages as $page) {
            ContentPage::query()->updateOrCreate(
                ['slug' => $page['slug']],
                [
                    ...$page,
                    'is_published' => true,
                    'published_at' => now(),
                ],
            );
        }
    }
}