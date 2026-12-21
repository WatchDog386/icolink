<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        if (app()->runningUnitTests()) {
            return;
        }

        $now = now();
        $posts = [
            ['How to place your router for stronger Wi-Fi at home', 'Connectivity tips', 'Sep 12, 2026', 'A few small changes to where your router sits can make a big difference to Wi-Fi speed and coverage. Here is where to put it and what to keep away from it.', null],
            ['ICOLINK expands coverage in Nyahururu and Ol Kalou', 'Company news', 'Aug 28, 2026', 'More homes and businesses can now connect to ICOLINK internet in Nyahururu and Ol Kalou, with packages from 8 Mbps at KSh 1,500 per month.', 'https://images.pexels.com/photos/32698507/pexels-photo-32698507.jpeg?auto=compress&cs=tinysrgb&w=900'],
            ['Choosing a CCTV setup for your shop or home', 'CCTV & security', 'Aug 14, 2026', 'How to think about camera positions, entrances, lighting and recording, so your CCTV system shows the areas that matter most.', null],
            ['What 8 Mbps, 12 Mbps and 20 Mbps can actually handle', 'Internet basics', 'Jul 30, 2026', 'A plain-English look at what each internet speed is good for, how many devices it supports and how to match a package to your household or business.', null],
            ['Why your internet slows down in the evening, and what to check', 'Connectivity tips', 'Jul 09, 2026', 'Evening is when most devices are online at once. Here are the simple checks to try first, and how to tell when it is time to ask for a higher speed.', 'https://images.pexels.com/photos/29711663/pexels-photo-29711663.jpeg?auto=compress&cs=tinysrgb&w=900'],
            ['How Maralal homes and businesses can get connected', 'Community news', 'Jun 25, 2026', 'ICOLINK internet is available in Maralal with packages from 12 Mbps at KSh 2,000 per month. Here is how to check coverage and book installation.', null],
            ['A simple guide to internet installation day', 'Internet basics', 'Jun 06, 2026', 'What to expect when our technician visits: the router setup, cabling, connecting your devices and the quick checks we do before we leave.', 'https://images.pexels.com/photos/38171148/pexels-photo-38171148.jpeg?auto=compress&cs=tinysrgb&w=900'],
            ['ICOLINK Technologies is connecting communities across Kenya', 'Company news', 'May 21, 2026', 'We install fast, reliable and affordable internet and CCTV for homes, businesses and communities in Nyahururu, Maralal, Ol Kalou and Ma4.', null],
            ['Keeping your CCTV cameras working through the rainy season', 'CCTV & security', 'May 02, 2026', 'Rain, dust and power cuts can affect cameras outdoors. Simple checks that help keep your CCTV system recording when you need it most.', null],
        ];

        foreach ($posts as [$title, $category, $date, $body, $image]) {
            $publishedAt = date('Y-m-d H:i:s', strtotime($date.' 09:00:00'));
            DB::table('blog_posts')->insert([
                'public_id' => 'post_'.substr(sha1($title), 0, 10),
                'title' => $title,
                'slug' => Str::slug($title),
                'category' => $category,
                'excerpt' => Str::limit($body, 180),
                'content' => $body."\n\nTalk to the ICOLINK team on 0703 126 213 or through our contact page if you would like help choosing the right option for your home or business.",
                'image_url' => $image,
                'status' => 'published',
                'published_at' => $publishedAt,
                'author_id' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        if (! Schema::hasTable('portfolio_items')) {
            return;
        }

        $projects = [
            ['Internet equipment installation', 'Residential', 'Router, cabling and wireless setup completed for a home internet installation.', '/project1.jpg.jpeg'],
            ['Network connection in the field', 'Business', 'A field installation connecting a business to ICOLINK internet in one of our service areas.', '/project2.jpg.jpeg'],
            ['Connectivity installation', 'Community', 'Connectivity installation work by ICOLINK Technologies Limited for homes and businesses.', '/project3.jpg.jpeg'],
        ];

        foreach ($projects as $index => [$title, $category, $description, $image]) {
            DB::table('portfolio_items')->insert([
                'public_id' => 'prj_seed'.($index + 1),
                'title' => $title,
                'slug' => Str::slug($title),
                'category' => $category,
                'description' => $description,
                'image_url' => $image,
                'status' => 'published',
                'uploaded_at' => $now->copy()->subMonths(2 - $index)->toDateTimeString(),
                'author_id' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        DB::table('blog_posts')->where('public_id', 'like', 'post_%')->delete();
        DB::table('portfolio_items')->where('public_id', 'like', 'prj_seed%')->delete();
    }
};
