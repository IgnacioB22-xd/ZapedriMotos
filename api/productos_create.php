<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Método no permitido'], 405);
}

try {
    require_admin();
    $body = read_json_body();
    $nombre = trim((string)($body['nombre'] ?? ''));
    $descripcion = trim((string)($body['descripcion'] ?? ''));
    $precio = trim((string)($body['precio'] ?? ''));
    $imagen = trim((string)($body['imagen'] ?? ''));

    if ($nombre === '' || $precio === '') {
        json_response(['ok' => false, 'error' => 'Nombre y precio son obligatorios.'], 400);
    }

    $pdo = get_pdo();
    $ordenStmt = $pdo->query('SELECT COALESCE(MAX(orden), 0) + 1 AS next_orden FROM productos');
    $nextOrden = (int)($ordenStmt->fetch()['next_orden'] ?? 1);

    $stmt = $pdo->prepare('INSERT INTO productos (nombre, descripcion, precio, imagen, orden) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$nombre, $descripcion !== '' ? $descripcion : null, $precio, $imagen !== '' ? $imagen : null, $nextOrden]);

    $id = (int)$pdo->lastInsertId();
    $select = $pdo->prepare('SELECT id, nombre, descripcion, precio, imagen, orden FROM productos WHERE id = ?');
    $select->execute([$id]);

    json_response(['ok' => true, 'producto' => $select->fetch()]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'No se pudo crear el producto.', 'detail' => $e->getMessage()], 500);
}
