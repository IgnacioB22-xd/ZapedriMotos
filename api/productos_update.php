<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Método no permitido'], 405);
}

try {
    require_admin();
    $body = read_json_body();
    $id = (int)($body['id'] ?? 0);
    $nombre = trim((string)($body['nombre'] ?? ''));
    $descripcion = trim((string)($body['descripcion'] ?? ''));
    $precio = trim((string)($body['precio'] ?? ''));
    $imagen = trim((string)($body['imagen'] ?? ''));

    if ($id <= 0 || $nombre === '' || $precio === '') {
        json_response(['ok' => false, 'error' => 'Datos inválidos para actualizar.'], 400);
    }

    $pdo = get_pdo();
    $stmt = $pdo->prepare('UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, imagen = ? WHERE id = ?');
    $stmt->execute([$nombre, $descripcion !== '' ? $descripcion : null, $precio, $imagen !== '' ? $imagen : null, $id]);

    $select = $pdo->prepare('SELECT id, nombre, descripcion, precio, imagen, orden FROM productos WHERE id = ?');
    $select->execute([$id]);
    $producto = $select->fetch();
    if (!$producto) {
        json_response(['ok' => false, 'error' => 'Producto no encontrado.'], 404);
    }

    json_response(['ok' => true, 'producto' => $producto]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'No se pudo actualizar el producto.', 'detail' => $e->getMessage()], 500);
}
