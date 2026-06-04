<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\EventInvitationController;
use App\Http\Controllers\Api\PublicGuestEntryController;
use App\Http\Controllers\Api\PublicInvitationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', fn (Request $request) => $request->user());

    Route::apiResource('events', EventController::class);
    Route::get('/events/{event}/manage', [EventController::class, 'manage']);
    Route::post('/events/{event}/invitations', [EventInvitationController::class, 'store']);
    Route::delete('/invitations/{invitation}', [EventInvitationController::class, 'destroy']);
});

Route::prefix('invitations/{token}')->group(function (): void {
    Route::get('/', [PublicInvitationController::class, 'show']);
    Route::post('/identify', [PublicInvitationController::class, 'identify']);
    Route::get('/entries', [PublicGuestEntryController::class, 'index']);
    Route::post('/entries', [PublicGuestEntryController::class, 'store']);
    Route::patch('/entries/{entry}', [PublicGuestEntryController::class, 'update']);
    Route::delete('/entries/{entry}', [PublicGuestEntryController::class, 'destroy']);
});
