<?php
// Optional administrator settings. The default installation needs no edits.
if (!defined('PYTHAGORAS_ENTRY')) {http_response_code(404); exit;}
return [
    'privatePath'=>null,          // Prefer an absolute path outside every virtual host's document root.
    'allowProtectedWebroot'=>false, // Permits only rank/private-store/ after an HTTP denial check.
    'publicOrigin'=>null,         // Example: 'https://example.org' (mandatory for the protected fallback).
    'maintenance'=>false,         // Pause shared reads and writes for offline backups or moves.
    'adminToken'=>null,           // Optional random moderation credential, at least 32 characters.
];
