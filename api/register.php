<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Método no permitido'], 405);
}

try {
    $body = read_json_body();
    $nombre = trim((string)($body['nombre'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($nombre === '' || $email === '' || $password === '') {
        json_response(['ok' => false, 'error' => 'Completá todos los campos.'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => false, 'error' => 'Email inválido.'], 400);
    }

    if (strlen($password) < 4) {
        json_response(['ok' => false, 'error' => 'La contraseña debe tener al menos 4 caracteres.'], 400);
    }

    $pdo = get_pdo();
    $check = $pdo->prepare('SELECT id FROM usuarios WHERE email = ? LIMIT 1');
    $check->execute([$email]);
    if ($check->fetch()) {
        json_response(['ok' => false, 'error' => 'Ya existe una cuenta con ese email.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, 'cliente')");
    $stmt->execute([$nombre, $email, $hash]);

    $user = [
        'id' => (int)$pdo->lastInsertId(),
        'nombre' => $nombre,
        'email' => $email,
        'rol' => 'cliente',
    ];
    $_SESSION['user'] = $user;

    json_response(['ok' => true, 'user' => $user]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'No se pudo crear la cuenta.', 'detail' => $e->getMessage()], 500);
}
