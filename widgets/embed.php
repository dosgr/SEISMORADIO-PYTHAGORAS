<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
$type=$_GET['widget']??'';
if(!in_array($type,['earth','player','full','geometry'],true)){http_response_code(404);exit;}
$en=($_GET['lang']??'')==='en';
header('Content-Type: text/html; charset=UTF-8');
header("Content-Security-Policy: frame-ancestors 'self' https:");
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-cache');
$html=file_get_contents(dirname(__DIR__).($en?'/en/index.html':'/index.html'));
echo str_replace('<head>','<head><base href="'.($en?'../en/':'../').'">',$html);
