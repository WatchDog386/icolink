<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('internet_packages', function (Blueprint $table) {
            $table->id();
            $table->string('public_id')->unique();
            $table->string('location')->index();
            $table->string('name');
            $table->unsignedSmallInteger('speed_mbps');
            $table->bigInteger('price')->default(0);
            $table->string('ideal_for')->nullable();
            $table->json('features')->nullable();
            $table->json('excluded_features')->nullable();
            $table->boolean('popular')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('status')->default('draft')->index();
            $table->timestamps();

            $table->unique(['location', 'speed_mbps']);
        });

        $locations = ['Nyahururu', 'Ol Kalou', 'Ma4', 'Maralal'];
        $standard = [
            [8, 1500, 'Basic', 'Light browsing', ['Email & social media', 'SD video streaming'], ['4K streaming', 'Gaming', 'Work from home'], false],
            [12, 2000, 'Essential', 'Everyday home', ['HD video streaming', 'Video calls', 'Smart home ready'], ['4K streaming', 'Competitive gaming'], false],
            [20, 2500, 'Standard', 'Best value', ['Full HD streaming', 'Online gaming', 'Work from home ready', 'Up to 8 devices'], ['4K multi-stream'], true],
            [25, 3000, 'Family Pro', 'Heavy streaming', ['4K streaming', 'Competitive gaming', 'Large household', 'Up to 12 devices'], ['Business grade'], false],
            [30, 3500, 'Ultra', 'Small offices', ['4K multi-stream', 'Team collaboration', 'Small business ready', 'Up to 15 devices'], [], false],
        ];
        $maralal = [
            [12, 2000, 'Essential', 'Everyday home', ['HD video streaming', 'Video calls', 'Smart home ready'], ['4K streaming', 'Competitive gaming'], false],
            [15, 2500, 'Home Plus', 'Streaming & WFH', ['Full HD streaming', 'Gaming & video calls', 'Work from home ready'], ['4K multi-stream', 'Business grade'], false],
            [20, 3000, 'Standard', 'Best value', ['Full HD streaming', 'Online gaming', 'Work from home ready', 'Up to 8 devices'], ['4K multi-stream'], true],
            [25, 3500, 'Family Pro', 'Heavy streaming', ['4K streaming', 'Competitive gaming', 'Large household', 'Up to 12 devices'], ['Business grade'], false],
            [35, 4000, 'Premium', 'Power teams', ['4K multi-stream', 'Team collaboration', 'Business grade', 'Up to 20 devices'], [], false],
        ];

        $rows = [];
        $now = now()->toDateTimeString();

        foreach ($locations as $location) {
            $plans = $location === 'Maralal' ? $maralal : $standard;
            foreach ($plans as $index => [$speed, $price, $name, $idealFor, $features, $excluded, $popular]) {
                $rows[] = [
                    'public_id' => 'pkg_'.substr(sha1($location.'|'.$speed), 0, 10),
                    'location' => $location,
                    'name' => $name,
                    'speed_mbps' => $speed,
                    'price' => $price * 100,
                    'ideal_for' => $idealFor,
                    'features' => json_encode($features),
                    'excluded_features' => json_encode($excluded),
                    'popular' => $popular,
                    'sort_order' => $index + 1,
                    'status' => 'published',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        DB::table('internet_packages')->insert($rows);
    }

    public function down(): void
    {
        Schema::dropIfExists('internet_packages');
    }
};
