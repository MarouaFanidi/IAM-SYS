<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Batiment>
 */
class BatimentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        static $typeIndex = 0;
        $types = ['Maison', 'Villa', 'Appartement', 'Duplex', 'Immeuble', 'Bureau', 'Local Commercial', 'Pavillon', 'Riad', 'Studio', 'Loft', 'Penthouse'];
        $etats = ['Excellent', 'Très bon', 'Bon', 'Moyen', 'À rénover'];
        $villes = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Fès', 'Agadir', 'Oujda', 'Meknès'];
        $remarques = [
            'Rénovation complète effectuée en 2023',
            'Besoin de travaux de peinture',
            'Système de chauffage à remplacer',
            'Excellent état général, bien entretenu',
            'Humidité détectée dans le sous-sol',
            'Installation électrique aux normes',
            'Jardin nécessite un entretien',
            'Parking privé avec 2 places',
            'Vue panoramique sur la ville',
            'Proche des écoles et commerces',
            'Climatisation à réviser',
            'Toiture refaite récemment',
            'Nécessite une isolation thermique',
            'Ascenseur fonctionnel',
            'Gardiennage 24h/24',
            'Piscine à rénover',
            'Cuisine équipée moderne',
            'Fenêtres double vitrage',
        ];
        
        // Alterner les types pour avoir plus de variété
        $type = $types[$typeIndex % count($types)];
        $typeIndex++;
        
        return [
            'type' => $type,
            'emplacement' => fake()->streetAddress() . ', ' . fake()->randomElement($villes),
            'etat' => fake()->randomElement($etats),
            'date_achat' => fake()->dateTimeBetween('-15 years', '-1 year'),
            'valeur_achat' => fake()->randomFloat(2, 150000, 5000000),
            'valeur_actuelle' => fake()->randomFloat(2, 180000, 6000000),
            'date_derniere_maintenance' => fake()->dateTimeBetween('-2 years', 'now'),
        ];
    }
}
