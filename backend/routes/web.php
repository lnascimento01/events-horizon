<?php

use Illuminate\Support\Facades\Route;

if (app()->environment('local')) {
    Route::get('/preview/errors/404', fn () => response()->view('errors.404', [], 404));
    Route::get('/preview/errors/500', fn () => response()->view('errors.500', [], 500));
}

Route::view('/{any?}', 'app')
    ->where('any', '^(?!api|storage|up).*$');
