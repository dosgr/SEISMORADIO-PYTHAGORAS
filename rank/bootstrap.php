<?php
// SPDX-License-Identifier: AGPL-3.0-only
if (!isset($route)) { http_response_code(404); exit; }
ini_set('display_errors','0');
if (PHP_VERSION_ID<80100 || PHP_INT_SIZE<8 || !function_exists('flock') || !function_exists('fsync') ||
    !function_exists('json_encode') || !function_exists('random_bytes') || !function_exists('hash') ||
    !function_exists('preg_match') || !function_exists('filter_var')) {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo '{"error":"php_incompatible","minimum":"8.1","bits":64}';
    exit;
}
define('PYTHAGORAS_ENTRY',true);
$config=require __DIR__.'/config.php';
require __DIR__.'/lib/storage.php';
require __DIR__.'/lib/game.php';
require __DIR__.'/lib/store.php';
require __DIR__.'/lib/ranking.php';
require __DIR__.'/lib/http.php';
\Pythagoras\serve($route,$config);
