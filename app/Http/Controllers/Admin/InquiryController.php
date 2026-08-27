<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOjtInquiryRequest;
use App\Models\OjtInquiry;
use App\Models\OjtProgram;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $this->validStatus($request->query('status'));
        $programId = $request->integer('program_id') ?: null;
        $search = trim((string) $request->query('search', ''));

        return Inertia::render('admin/inquiries', [
            'filters' => [
                'status' => $status ?? 'all',
                'program_id' => $programId ? (string) $programId : 'all',
                'search' => $search,
            ],
            'statuses' => OjtInquiry::statuses(),
            'programs' => OjtProgram::query()
                ->orderBy('title')
                ->get(['id', 'title']),
            'summary' => [
                'total' => OjtInquiry::query()->count(),
                'pending' => OjtInquiry::query()->where('status', OjtInquiry::STATUS_PENDING)->count(),
                'inReview' => OjtInquiry::query()->where('status', OjtInquiry::STATUS_IN_REVIEW)->count(),
                'responded' => OjtInquiry::query()->where('status', OjtInquiry::STATUS_RESPONDED)->count(),
            ],
            'inquiries' => OjtInquiry::query()
                ->with(['program:id,title,slug', 'assignee:id,name'])
                ->status($status)
                ->when($programId, fn (Builder $query) => $query->where('ojt_program_id', $programId))
                ->when($search !== '', function (Builder $query) use ($search): void {
                    $query->where(function (Builder $query) use ($search): void {
                        $query->where('full_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('school', 'like', "%{$search}%")
                            ->orWhere('course', 'like', "%{$search}%");
                    });
                })
                ->latest()
                ->paginate(10)
                ->withQueryString(),
        ]);
    }

    public function update(UpdateOjtInquiryRequest $request, OjtInquiry $inquiry): RedirectResponse
    {
        $status = $request->validated('status');

        $inquiry->forceFill([
            'status' => $status,
            'assigned_to' => $inquiry->assigned_to ?: $request->user()->id,
            'responded_at' => $status === OjtInquiry::STATUS_RESPONDED ? ($inquiry->responded_at ?: now()) : null,
        ])->save();

        return back()->with('success', 'Inquiry status has been updated.');
    }

    private function validStatus(mixed $status): ?string
    {
        return in_array($status, OjtInquiry::statuses(), true) ? $status : null;
    }
}
