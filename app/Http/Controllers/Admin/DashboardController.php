<?php

namespace App\Http\Controllers\Admin;

use App\Enums\InquiryStatus;
use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Model;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * @var array<string, array{0: class-string<Model>, 1: string, 2: string, 3: string}>
     */
    private const CONTENT = [
        'pages' => [Page::class, 'Pages', 'pages', 'title'],
        'categories' => [ProductCategory::class, 'Categories', 'categories', 'name'],
        'products' => [Product::class, 'Products & services', 'products', 'title'],
        'projects' => [Project::class, 'Projects', 'projects', 'title'],
        'partners' => [Partner::class, 'Partners', 'partners', 'name'],
        'team' => [TeamMember::class, 'Team members', 'team', 'name'],
    ];

    public function __invoke(): Response
    {
        $stats = [];
        $awaiting = collect();

        foreach (self::CONTENT as $type => [$class, $label, $routeName, $titleColumn]) {
            $stats[] = [
                'type' => $type,
                'label' => $label,
                'url' => route("admin.{$routeName}.index"),
                'published' => $class::query()->published()->count(),
                'total' => $class::query()->count(),
            ];

            $class::query()
                ->awaitingPublication()
                ->latest('updated_at')
                ->limit(10)
                ->get()
                ->each(fn (Model $model) => $awaiting->push([
                    'type' => $type,
                    'type_label' => $label,
                    'title' => $model->{$titleColumn},
                    'state' => $model->publication_state,
                    'published_at' => $model->published_at?->toIso8601String(),
                    'updated_at' => $model->updated_at?->toIso8601String(),
                    'edit_url' => route("admin.{$routeName}.edit", $model),
                    'preview_url' => route('admin.preview', [$type, $model->getKey()]),
                ]));
        }

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'awaiting' => $awaiting->sortByDesc('updated_at')->take(12)->values(),
            'newInquiries' => Inquiry::query()->where('status', InquiryStatus::New)->count(),
            'recentInquiries' => Inquiry::query()
                ->latest()
                ->limit(6)
                ->get(['id', 'name', 'email', 'subject', 'message', 'status', 'created_at'])
                ->map(fn (Inquiry $inquiry) => [
                    'id' => $inquiry->id,
                    'name' => $inquiry->name,
                    'email' => $inquiry->email,
                    'subject' => $inquiry->subject ?: str($inquiry->message)->limit(80)->toString(),
                    'status' => $inquiry->status->value,
                    'status_label' => $inquiry->status->label(),
                    'created_at' => $inquiry->created_at?->toIso8601String(),
                    'url' => route('admin.inquiries.show', $inquiry),
                ]),
        ]);
    }
}
