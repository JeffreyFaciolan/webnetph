<?php

namespace App\Http\Controllers\Admin;

use App\Enums\InquiryStatus;
use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Inquiry::class);

        $status = $request->query('status');
        $term = trim((string) $request->query('q', ''));

        $inquiries = Inquiry::query()
            ->with('product:id,title')
            ->when(is_string($status) && InquiryStatus::tryFrom($status), fn (Builder $query) => $query->where('status', $status))
            ->when($term !== '', function (Builder $query) use ($term): void {
                $like = '%'.addcslashes(mb_substr($term, 0, 100), '%_\\').'%';
                $query->where(fn (Builder $query) => $query
                    ->where('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('company', 'like', $like)
                    ->orWhere('subject', 'like', $like));
            })
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Inquiry $inquiry) => [
                'id' => $inquiry->id,
                'name' => $inquiry->name,
                'email' => $inquiry->email,
                'company' => $inquiry->company,
                'subject' => $inquiry->subject ?: str($inquiry->message)->limit(80)->toString(),
                'product' => $inquiry->product?->title,
                'status' => $inquiry->status->value,
                'status_label' => $inquiry->status->label(),
                'is_read' => $inquiry->read_at !== null,
                'created_at' => $inquiry->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/inquiries/index', [
            'inquiries' => $inquiries,
            'filters' => ['status' => $status, 'q' => $term],
            'statuses' => $this->statuses(),
        ]);
    }

    public function show(Request $request, Inquiry $inquiry): Response
    {
        Gate::authorize('view', $inquiry);

        if ($inquiry->read_at === null) {
            $inquiry->forceFill(['read_at' => now()])->save();
        }

        $inquiry->load(['product.category', 'handler:id,name']);

        return Inertia::render('admin/inquiries/show', [
            'inquiry' => [
                ...$inquiry->only(['id', 'name', 'email', 'phone', 'company', 'subject', 'message', 'notes', 'source_url', 'ip_address', 'user_agent']),
                'status' => $inquiry->status->value,
                'product' => $inquiry->product ? ['title' => $inquiry->product->title, 'edit_url' => route('admin.products.edit', $inquiry->product)] : null,
                'handler' => $inquiry->handler?->name,
                'created_at' => $inquiry->created_at?->toIso8601String(),
                'updated_at' => $inquiry->updated_at?->toIso8601String(),
            ],
            'statuses' => $this->statuses(),
            'canDelete' => $request->user()->can('delete', $inquiry),
        ]);
    }

    public function update(Request $request, Inquiry $inquiry): RedirectResponse
    {
        Gate::authorize('update', $inquiry);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(InquiryStatus::class)],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $inquiry->update([...$validated, 'handled_by' => $request->user()->id]);

        return back()->with('success', 'Inquiry updated.');
    }

    public function destroy(Inquiry $inquiry): RedirectResponse
    {
        Gate::authorize('delete', $inquiry);

        $inquiry->delete();

        return to_route('admin.inquiries.index')->with('success', 'Inquiry deleted.');
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statuses(): array
    {
        return collect(InquiryStatus::cases())->map(fn (InquiryStatus $status) => ['value' => $status->value, 'label' => $status->label()])->all();
    }
}
