<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\BatimentController;

Route::prefix('batiments')->group(function () {
    Route::get('/', [BatimentController::class, 'index']);
    Route::post('/', [BatimentController::class, 'store']);
    Route::get('/{batiment}', [BatimentController::class, 'show']);
    Route::put('/{batiment}', [BatimentController::class, 'update']);
    Route::delete('/{batiment}', [BatimentController::class, 'destroy']);
});
