<?php

use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\RaffleController;
use Illuminate\Support\Facades\Route;

// Employee routes
Route::get('/employees/search', [EmployeeController::class, 'search'])
    ->middleware('throttle:30,1');

Route::post('/employees/{employee}/attend', [EmployeeController::class, 'attend']);

// Raffle routes
Route::get('/raffle/eligible', [RaffleController::class, 'eligible']);

Route::post('/raffle/draw', [RaffleController::class, 'draw'])
    ->middleware('throttle:5,1');

Route::get('/raffle/winners', [RaffleController::class, 'winners']);

Route::post('/raffle/reset', [RaffleController::class, 'reset']);

// Stats
Route::get('/stats', [RaffleController::class, 'stats']);
