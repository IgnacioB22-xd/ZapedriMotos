CREATE DATABASE IF NOT EXISTS zampedri CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zampedri;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT NULL,
  precio VARCHAR(50) NOT NULL,
  imagen VARCHAR(255) NULL,
  orden INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO usuarios (nombre, email, password_hash, rol)
VALUES ('Administrador', 'admin@zampedri.com', '$2y$10$yWntBsDKG1JTxOam4hVVlO8wnA5nrHo.h7vrnNiS3FVRPYmuNXWRC', 'admin')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), rol = VALUES(rol);

INSERT INTO productos (nombre, descripcion, precio, imagen, orden)
SELECT seed.nombre, seed.descripcion, seed.precio, seed.imagen, seed.orden
FROM (
  SELECT 'Aceite Castrol Actevo 4T 20W-50' AS nombre, 'Lubricante para motor 4T.' AS descripcion, '18.000' AS precio, 'assets/img/Castrol.png' AS imagen, 1 AS orden
  UNION ALL SELECT 'Aceite Motul 5100 4T', 'Semisintético de 1 litro.', '35.000', 'assets/img/motul.png', 2
  UNION ALL SELECT 'Aceite para motor 2 tiempos Yamalube', 'Envase de 1 litro, para motores 2T.', '15.000', 'assets/img/Yamalube.png', 3
  UNION ALL SELECT 'Bujía NGK C7HSA', 'Bujía para moto.', '8.000', 'assets/img/Bujia.png', 4
  UNION ALL SELECT 'Filtro de aceite para moto', 'Filtro de aceite.', '14.000', 'assets/img/Filtro.png', 5
  UNION ALL SELECT 'Lubricante para cadena de moto', 'Lubricante para cadena.', '25.000', 'assets/img/lubricante.png', 6
  UNION ALL SELECT 'Grasa lubricante para cadena Penetrit', 'Grasa para cadena.', '10.000', 'assets/img/Grasa.png', 7
  UNION ALL SELECT 'Limpiador de cadena para moto', 'Desengrasante en aerosol para quitar residuos antes de lubricar.', '15.000', 'assets/img/cadena.png', 8
  UNION ALL SELECT 'Líquido de frenos DOT 4', 'Líquido de frenos.', '18.000', 'assets/img/DOT.png', 9
  UNION ALL SELECT 'Pastillas de freno para moto', 'Juego de pastillas de freno.', '30.000', 'assets/img/Pastillas.png', 10
  UNION ALL SELECT 'Filtro de nafta universal', 'Filtro de combustible universal.', '5.000', 'assets/img/universal.png', 11
  UNION ALL SELECT 'Cámara de aire para moto rodado 18', 'Cámara de aire rodado 18.', '13.000', 'assets/img/aire.png', 12
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM productos LIMIT 1);
