<?php

namespace App\Http\Controllers;

use App\Models\CoachPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PaymentProofController extends Controller
{
    public function __invoke(Request $request, CoachPayment $coachPayment): BinaryFileResponse
    {
        $coachPayment->loadMissing('coachProfile:id,user_id');
        $user = $request->user();

        abort_unless($user->isAdmin() || (int) $coachPayment->coachProfile->user_id === (int) $user->id, 403);
        abort_unless(Storage::disk('local')->exists($coachPayment->proof_path), 404);

        return response()->file(Storage::disk('local')->path($coachPayment->proof_path));
    }
}
