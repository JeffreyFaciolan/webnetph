<?php

namespace App\Models;

use Database\Factories\CoachContactFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CoachContact extends Model
{
    /** @use HasFactory<CoachContactFactory> */
    use HasFactory;

    public const TYPE_PHONE = 'phone';

    public const TYPE_MESSENGER = 'messenger';

    public const TYPE_WHATSAPP = 'whatsapp';

    public const TYPE_FACEBOOK = 'facebook';

    public const TYPE_INSTAGRAM = 'instagram';

    public const TYPE_WEBSITE = 'website';

    public const TYPE_OTHER = 'other';

    /**
     * Display labels for every type except "other", which carries its own
     * coach-supplied label instead.
     *
     * @var array<string, string>
     */
    public const LABELS = [
        self::TYPE_PHONE => 'Phone',
        self::TYPE_MESSENGER => 'Messenger',
        self::TYPE_WHATSAPP => 'WhatsApp / Viber',
        self::TYPE_FACEBOOK => 'Facebook page',
        self::TYPE_INSTAGRAM => 'Instagram',
        self::TYPE_WEBSITE => 'Website',
        self::TYPE_OTHER => 'Other',
    ];

    protected $fillable = [
        'coach_profile_id',
        'type',
        'label',
        'value',
        'sort_order',
        'is_visible',
    ];

    protected $attributes = [
        'is_visible' => true,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_visible' => 'boolean',
        ];
    }

    public function coachProfile(): BelongsTo
    {
        return $this->belongsTo(CoachProfile::class);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_visible', true);
    }

    /**
     * @return array<int, string>
     */
    public static function types(): array
    {
        return array_keys(self::LABELS);
    }

    public function displayLabel(): string
    {
        if ($this->type === self::TYPE_OTHER && filled($this->label)) {
            return $this->label;
        }

        return self::LABELS[$this->type] ?? ($this->label ?: 'Contact');
    }
}
