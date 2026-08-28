<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Converts coach_profiles' six fixed contact columns into a repeatable
     * coach_contacts list, so a coach can add or remove contact methods
     * (including more than one of the same type) instead of being limited
     * to exactly one phone, one Messenger link, etc.
     */
    public function up(): void
    {
        Schema::create('coach_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coach_profile_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->string('label')->nullable();
            $table->string('value');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['coach_profile_id', 'sort_order']);
        });

        $this->migrateExistingContacts();

        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'phone',
                'contact_messenger',
                'contact_whatsapp',
                'contact_facebook',
                'contact_instagram',
                'contact_website',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->string('phone')->nullable()->after('location');
            $table->string('contact_messenger')->nullable()->after('phone');
            $table->string('contact_whatsapp')->nullable()->after('contact_messenger');
            $table->string('contact_facebook')->nullable()->after('contact_whatsapp');
            $table->string('contact_instagram')->nullable()->after('contact_facebook');
            $table->string('contact_website')->nullable()->after('contact_instagram');
        });

        $this->restoreLegacyColumns();

        Schema::dropIfExists('coach_contacts');
    }

    private function migrateExistingContacts(): void
    {
        DB::table('coach_profiles')
            ->select(['id', 'phone', 'contact_messenger', 'contact_whatsapp', 'contact_facebook', 'contact_instagram', 'contact_website'])
            ->orderBy('id')
            ->each(function (object $profile): void {
                $sortOrder = 0;
                $now = now();

                foreach ([
                    'phone' => $profile->phone,
                    'messenger' => $profile->contact_messenger,
                    'whatsapp' => $profile->contact_whatsapp,
                    'facebook' => $profile->contact_facebook,
                    'instagram' => $profile->contact_instagram,
                    'website' => $profile->contact_website,
                ] as $type => $value) {
                    if (! filled($value)) {
                        continue;
                    }

                    DB::table('coach_contacts')->insert([
                        'coach_profile_id' => $profile->id,
                        'type' => $type,
                        'label' => null,
                        'value' => $value,
                        'sort_order' => $sortOrder++,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });
    }

    private function restoreLegacyColumns(): void
    {
        $columnByType = [
            'phone' => 'phone',
            'messenger' => 'contact_messenger',
            'whatsapp' => 'contact_whatsapp',
            'facebook' => 'contact_facebook',
            'instagram' => 'contact_instagram',
            'website' => 'contact_website',
        ];

        DB::table('coach_contacts')
            ->orderBy('coach_profile_id')
            ->orderBy('sort_order')
            ->get()
            ->groupBy('coach_profile_id')
            ->each(function ($contacts, $coachProfileId) use ($columnByType): void {
                $attributes = [];

                foreach ($contacts as $contact) {
                    $column = $columnByType[$contact->type] ?? null;

                    if ($column && ! isset($attributes[$column])) {
                        $attributes[$column] = $contact->value;
                    }
                }

                if ($attributes !== []) {
                    DB::table('coach_profiles')->where('id', $coachProfileId)->update($attributes);
                }
            });
    }
};
