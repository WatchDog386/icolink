<?php

namespace Database\Seeders;

use App\Models\InternetPackage;
use Illuminate\Database\Seeder;

class InternetPackageSeeder extends Seeder
{
    /**
     * Create the original ICOLINK internet packages if they are missing.
     * Existing packages are left untouched so admin edits survive deployments.
     */
    public function run(): void
    {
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

        $locations = [
            'Nyahururu' => $standard,
            'Maralal' => $maralal,
            'Ol Kalou' => $standard,
            'Ma4' => $standard,
        ];

        foreach ($locations as $location => $plans) {
            foreach ($plans as $index => [$speed, $price, $name, $idealFor, $features, $excluded, $popular]) {
                InternetPackage::query()->firstOrCreate(
                    [
                        'location' => $location,
                        'speed_mbps' => $speed,
                    ],
                    [
                        'public_id' => 'pkg_'.substr(sha1($location.'|'.$speed), 0, 10),
                        'name' => $name,
                        'price' => $price * 100,
                        'ideal_for' => $idealFor,
                        'features' => $features,
                        'excluded_features' => $excluded,
                        'popular' => $popular,
                        'sort_order' => $index + 1,
                        'status' => 'published',
                    ],
                );
            }
        }
    }
}
