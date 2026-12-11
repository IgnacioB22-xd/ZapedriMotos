<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Método no permitido'], 405);
}

try {
    $body = read_json_body();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        json_response(['ok' => false, 'error' => 'Completá email y contraseña.'], 400);
    }

    $pdo = get_pdo();
    $stmt = $pdo->prepare('SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, (string)$user['password_hash'])) {
        json_response(['ok' => false, 'error' => 'Email o contraseña incorrectos.'], 401);
    }

    $_SESSION['user'] = [
        'id' => (int)$user['id'],
        'nombre' => $user['nombre'],
        'email' => $user['email'],
        'rol' => $user['rol'],
    ];

    json_response(['ok' => true, 'user' => $_SESSION['user']]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'No se pudo iniciar sesión.', 'detail' => $e->getMessage()], 500);
}
