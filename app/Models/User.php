<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'cms_role_id',
        'role',
        'status',
        'terms_accepted_at',
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $attributes = [
        'role' => UserRole::Coach->value,
        'status' => UserStatus::Active->value,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'status' => UserStatus::class,
        ];
    }

    public function cmsRole(): BelongsTo
    {
        return $this->belongsTo(CmsRole::class);
    }

    public function cmsModules(): BelongsToMany
    {
        return $this->belongsToMany(CmsModule::class, 'user_module_access')
            ->withPivot('granted_by')
            ->withTimestamps();
    }

    public function coachProfile(): HasOne
    {
        return $this->hasOne(CoachProfile::class);
    }

    public function createdOjtPrograms(): HasMany
    {
        return $this->hasMany(OjtProgram::class, 'created_by');
    }

    public function updatedOjtPrograms(): HasMany
    {
        return $this->hasMany(OjtProgram::class, 'updated_by');
    }

    public function assignedOjtInquiries(): HasMany
    {
        return $this->hasMany(OjtInquiry::class, 'assigned_to');
    }

    public function hasCmsRole(string $slug): bool
    {
        if ($slug === CmsRole::SLUG_ADMIN && $this->isAdmin()) {
            return true;
        }

        if ($this->relationLoaded('cmsRole')) {
            return $this->cmsRole?->slug === $slug;
        }

        return $this->cmsRole()->where('slug', $slug)->exists();
    }

    public function hasModuleAccess(string $slug): bool
    {
        if ($this->hasCmsRole(CmsRole::SLUG_ADMIN)) {
            return true;
        }

        if ($this->relationLoaded('cmsModules')) {
            return $this->cmsModules->contains('slug', $slug);
        }

        return $this->cmsModules()->where('slug', $slug)->exists();
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    public function isCoach(): bool
    {
        return $this->role === UserRole::Coach;
    }

    public function isActive(): bool
    {
        return $this->status === UserStatus::Active;
    }

    public function scopeRole(Builder $query, UserRole $role): Builder
    {
        return $query->where('role', $role);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', UserStatus::Active);
    }
}