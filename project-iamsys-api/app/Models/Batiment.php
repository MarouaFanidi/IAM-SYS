<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Batiment extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'emplacement',
        'etat',
        'date_achat',
        'valeur_achat',
        'valeur_actuelle',
        'date_derniere_maintenance'
    ];

    protected $casts = [
        'date_achat' => 'date:Y-m-d',
        'date_derniere_maintenance' => 'date:Y-m-d',
        'valeur_achat' => 'decimal:2',
        'valeur_actuelle' => 'decimal:2',
    ];
}
