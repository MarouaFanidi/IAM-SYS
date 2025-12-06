<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Batiment;
use Illuminate\Http\Request;

class BatimentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $batiments = Batiment::orderBy('id', 'asc')->get();
        return response()->json($batiments);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|string|max:255',
            'emplacement' => 'required|string|max:500',
            'etat' => 'required|string|max:255',
            'date_achat' => 'required|date',
            'valeur_achat' => 'required|numeric|min:0',
            'valeur_actuelle' => 'required|numeric|min:0',
            'date_derniere_maintenance' => 'required|date',
        ]);

        $batiment = Batiment::create($validated);
        
        return response()->json([
            'message' => 'Bâtiment créé avec succès',
            'data' => $batiment
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Batiment $batiment)
    {
        return response()->json($batiment);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Batiment $batiment)
    {
        $validated = $request->validate([
            'type' => 'sometimes|string|max:255',
            'emplacement' => 'sometimes|string|max:500',
            'etat' => 'sometimes|string|max:255',
            'date_achat' => 'sometimes|date',
            'valeur_achat' => 'sometimes|numeric|min:0',
            'valeur_actuelle' => 'sometimes|numeric|min:0',
            'date_derniere_maintenance' => 'sometimes|date',
        ]);

        $batiment->update($validated);
        
        return response()->json([
            'message' => 'Bâtiment modifié avec succès',
            'data' => $batiment
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Batiment $batiment)
    {
        $batiment->delete();
        
        return response()->json([
            'message' => 'Bâtiment supprimé avec succès'
        ]);
    }
}
