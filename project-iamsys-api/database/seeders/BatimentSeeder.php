<?php

namespace Database\Seeders;

use App\Models\Batiment;
use Illuminate\Database\Seeder;

class BatimentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Créer 20 bâtiments avec fake data
        Batiment::factory(20)->create();
    }
}
