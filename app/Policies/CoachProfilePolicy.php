<?php

namespace App\Policies;

use App\Models\CoachProfile;
use App\Models\User;

class CoachProfilePolicy
{
    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, CoachProfile $coachProfile): bool
    {
        return $user->isCoach()
            && $user->isActive()
            && $coachProfile->user_id === $user->id;
    }
}