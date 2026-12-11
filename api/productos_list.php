<?php
require __DIR__ . '/config.php';

try {
    $pdo = get_pdo();
    $stmt = $pdo->query('SELECT id, nombre, descripcion, precio, imagen, orden FROM productos ORDER BY orden ASC, id ASC');
    $productos = $stmt->fetchAll();
    json_response(['ok' => true, 'productos' => $productos]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'No se pudieron cargar los productos.', 'detail' => $e->getMessage()], 500);
}
