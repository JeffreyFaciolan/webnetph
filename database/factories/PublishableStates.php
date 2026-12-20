<?php

namespace Database\Factories;

use App\Enums\ContentStatus;

/**
 * Draft / published / scheduled states shared by content factories.
 */
trait PublishableStates
{
    public function published(): static
    {
        return $this->state(fn () => ['status' => ContentStatus::Published, 'published_at' => now()->subDay()]);
    }

    public function draft(): static
    {
        return $this->state(fn () => ['status' => ContentStatus::Draft, 'published_at' => null]);
    }

    public function scheduled(): static
    {
        return $this->state(fn () => ['status' => ContentStatus::Published, 'published_at' => now()->addWeek()]);
    }
}
