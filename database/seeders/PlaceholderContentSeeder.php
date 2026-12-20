<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Enums\ProductType;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\TeamMember;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * OPTIONAL, local only: clearly labelled sample entries so the public pages
 * can be reviewed before real content exists. Every name is a bracketed
 * placeholder; none of it describes real clients, partners or results.
 *
 *   php artisan db:seed --class=PlaceholderContentSeeder
 *
 * Delete these entries in the CMS before launch.
 */
class PlaceholderContentSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('PlaceholderContentSeeder must not run in production.');
        }

        $published = ['status' => ContentStatus::Published, 'published_at' => now()];

        $categories = collect([1, 2])->map(fn (int $n) => ProductCategory::query()->firstOrCreate(
            ['slug' => "placeholder-category-{$n}"],
            ['name' => "[Placeholder category {$n}]", 'summary' => '[Category summary placeholder]', 'description' => '[Category description placeholder]', 'sort_order' => $n, ...$published],
        ));

        $products = collect();

        foreach ($categories as $category) {
            foreach ([1, 2] as $n) {
                $slug = "{$category->slug}-item-{$n}";
                $products->push(Product::query()->firstOrCreate(['slug' => $slug], [
                    'product_category_id' => $category->id,
                    'type' => $n === 1 ? ProductType::Service : ProductType::Product,
                    'title' => '[Placeholder '.($n === 1 ? 'service' : 'product')." {$category->sort_order}.{$n}]",
                    'summary' => '[Short description placeholder]',
                    'body' => "## [Section heading]\n\n[Detailed description placeholder. Replace in Admin → Products & services.]",
                    'is_featured' => true,
                    'sort_order' => $n,
                    ...$published,
                ]));
            }
        }

        foreach ([1, 2, 3] as $n) {
            $project = Project::query()->firstOrCreate(['slug' => "placeholder-project-{$n}"], [
                'title' => "[Placeholder project {$n}]",
                'client_name' => '[Client name]',
                'industry' => '[Industry]',
                'summary' => '[One-sentence project summary placeholder]',
                'challenge' => '[Describe the challenge]',
                'solution' => '[Describe the solution]',
                'outcome' => '[Describe the outcome — use only verified results]',
                'is_featured' => true,
                'sort_order' => $n,
                ...$published,
            ]);
            $project->products()->syncWithoutDetaching([$products[$n - 1]->id]);
        }

        foreach ([1, 2, 3] as $n) {
            Partner::query()->firstOrCreate(['name' => "[Placeholder partner {$n}]"], [
                'partner_type' => '[Partnership type]',
                'description' => '[Partner description placeholder]',
                'is_featured' => true,
                'sort_order' => $n,
                ...$published,
            ]);

            TeamMember::query()->firstOrCreate(['name' => "[Team member {$n}]"], [
                'position' => '[Position]',
                'bio' => '[Short bio placeholder]',
                'sort_order' => $n,
                ...$published,
            ]);
        }
    }
}
