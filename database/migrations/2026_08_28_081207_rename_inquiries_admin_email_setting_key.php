<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * The "inquiries.admin_email" setting also doubled as the recipient for
     * payment-review alerts, so it survives the OJT Programs/Inquiries
     * removal under a name that reflects its real, broader purpose.
     */
    public function up(): void
    {
        DB::table('app_settings')
            ->where('key', 'inquiries.admin_email')
            ->update(['key' => 'platform.admin_alert_email']);
    }

    public function down(): void
    {
        DB::table('app_settings')
            ->where('key', 'platform.admin_alert_email')
            ->update(['key' => 'inquiries.admin_email']);
    }
};
