<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Page;
use App\Support\PageTemplates;
use Illuminate\Database\Seeder;

/**
 * The fixed pages the site's routes rely on. All copy is a bracketed
 * placeholder to be replaced in Admin → Pages; nothing here describes the
 * real company.
 */
class PageSeeder extends Seeder
{
    public function run(): void
    {
        $this->page(Page::KEY_HOME, Page::TEMPLATE_HOME, 'Home', [
            'hero' => [
                'heading' => '[Headline that says what the company does]',
                'subheading' => '[One or two sentences for your main audience — replace in Admin → Pages → Home]',
                'cta_label' => 'Contact us',
                'cta_url' => '/contact',
            ],
            'intro' => ['enabled' => true, 'heading' => '[Introduction heading]', 'body' => '[Short introduction to the company. Replace this placeholder text in the CMS.]'],
            'featured_offerings' => ['enabled' => true, 'heading' => 'Products and services', 'intro' => '[Optional introduction to your offerings]'],
            'featured_projects' => ['enabled' => true, 'heading' => 'Selected projects', 'intro' => '[Optional introduction to your portfolio]'],
            'partners' => ['enabled' => true, 'heading' => 'Partners', 'intro' => null],
            'contact_cta' => ['enabled' => true, 'heading' => '[Call-to-action heading]', 'body' => '[Invite visitors to get in touch]', 'button_label' => 'Get in touch'],
        ]);

        $this->page(Page::KEY_ABOUT, Page::TEMPLATE_ABOUT, 'About Us', [
            'hero' => ['heading' => 'About [Company Name]', 'subheading' => '[Short summary of who you are]'],
            'story' => ['enabled' => true, 'heading' => 'Our story', 'body' => '[Company story placeholder — add how and why the company started.]'],
            'mission' => ['enabled' => true, 'heading' => 'Mission', 'body' => '[Mission statement placeholder]'],
            'vision' => ['enabled' => true, 'heading' => 'Vision', 'body' => '[Vision statement placeholder]'],
            'values' => ['enabled' => true, 'heading' => 'Our values', 'intro' => null, 'items' => [
                ['title' => '[Value 1]', 'description' => '[What this value means in practice]'],
                ['title' => '[Value 2]', 'description' => '[What this value means in practice]'],
                ['title' => '[Value 3]', 'description' => '[What this value means in practice]'],
            ]],
            'team' => ['enabled' => true, 'heading' => 'Our team', 'intro' => null],
        ]);

        $this->page(Page::KEY_CONTACT, Page::TEMPLATE_CONTACT, 'Contact', [
            'hero' => ['heading' => 'Contact us', 'subheading' => '[Tell visitors what to contact you about and how quickly you reply]'],
            'details' => ['heading' => 'Contact details', 'intro' => null],
            'form' => ['heading' => 'Send an inquiry', 'intro' => null, 'success_message' => 'Thank you. Your message has been sent and we will get back to you soon.'],
        ]);

        $this->page(Page::KEY_PRIVACY, Page::TEMPLATE_LEGAL, 'Privacy Policy', body: <<<'MD'
> **Placeholder.** Replace this page with a privacy policy reviewed for your jurisdiction (for example, the Philippine Data Privacy Act of 2012) before launch.

## What this site collects

When you send an inquiry, the site stores the details you enter (name, email, optional phone and company, and your message), together with your IP address and browser information for spam prevention.

## How it is used

[Describe how inquiries are used, who can access them, how long they are kept, and how visitors can ask for their data to be corrected or deleted.]

## Contact

[Data protection contact details]
MD);

        $this->page(Page::KEY_TERMS, Page::TEMPLATE_LEGAL, 'Terms of Use', body: <<<'MD'
> **Placeholder.** Replace this page with your terms of use before launch.

[Terms of use content]
MD);
    }

    /**
     * @param  array<string, array<string, mixed>>  $sections
     */
    private function page(string $key, string $template, string $title, array $sections = [], ?string $body = null): void
    {
        Page::query()->firstOrCreate(['key' => $key], [
            'template' => $template,
            'title' => $title,
            'slug' => $key,
            'sections' => PageTemplates::usesSections($template) ? PageTemplates::sanitize($template, $sections) : null,
            'body' => $body,
            'status' => ContentStatus::Published,
            'published_at' => now(),
        ]);
    }
}
