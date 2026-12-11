<?php
require __DIR__ . '/config.php';

$user = current_user();
json_response(['ok' => true, 'authenticated' => $user !== null, 'user' => $user]);
