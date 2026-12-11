(() => {
  const API_BASE = "api";

  const defaultProducts = [
    { id: null, nombre: "Aceite Castrol Actevo 4T 20W-50", descripcion: "Lubricante para motor 4T.", precio: "18.000", imagen: "assets/img/Castrol.png" },
    { id: null, nombre: "Aceite Motul 5100 4T", descripcion: "SemisintÃ©tico de 1 litro.", precio: "35.000", imagen: "assets/img/motul.png" },
    { id: null, nombre: "Aceite para motor 2 tiempos Yamalube", descripcion: "Envase de 1 litro, para motores 2T.", precio: "15.000", imagen: "assets/img/Yamalube.png" },
    { id: null, nombre: "BujÃ­a NGK C7HSA", descripcion: "BujÃ­a para moto.", precio: "8.000", imagen: "assets/img/Bujia.png" },
    { id: null, nombre: "Filtro de aceite para moto", descripcion: "Filtro de aceite.", precio: "14.000", imagen: "assets/img/Filtro.png" },
    { id: null, nombre: "Lubricante para cadena de moto", descripcion: "Lubricante para cadena.", precio: "25.000", imagen: "assets/img/lubricante.png" },
    { id: null, nombre: "Grasa lubricante para cadena Penetrit", descripcion: "Grasa para cadena.", precio: "10.000", imagen: "assets/img/Grasa.png" },
    { id: null, nombre: "Limpiador de cadena para moto", descripcion: "Desengrasante en aerosol para quitar residuos antes de lubricar.", precio: "15.000", imagen: "assets/img/cadena.png" },
    { id: null, nombre: "LÃ­quido de frenos DOT 4", descripcion: "LÃ­quido de frenos.", precio: "18.000", imagen: "assets/img/DOT.png" },
    { id: null, nombre: "Pastillas de freno para moto", descripcion: "Juego de pastillas de freno.", precio: "30.000", imagen: "assets/img/Pastillas.png" },
    { id: null, nombre: "Filtro de nafta universal", descripcion: "Filtro de combustible universal.", precio: "5.000", imagen: "assets/img/universal.png" },
    { id: null, nombre: "CÃ¡mara de aire para moto rodado 18", descripcion: "CÃ¡mara de aire rodado 18.", precio: "13.000", imagen: "assets/img/aire.png" }
  ];
  const productsGrid = document.getElementById("productsGrid");
  const adminTableBody = document.getElementById("adminProductsTableBody");
  const productForm = document.getElementById("productForm");
  const productIndexInput = document.getElementById("productIndex");
  const productNameInput = document.getElementById("productName");
  const productPriceInput = document.getElementById("productPrice");
  const productImageInput = document.getElementById("productImage");
  const productDescriptionInput = document.getElementById("productDescription");
  const clearProductFormBtn = document.getElementById("clearProductFormBtn");
  const resetProductsBtn = document.getElementById("resetProductsBtn");
  const adminProductosModalEl = document.getElementById("adminProductosModal");
  const adminProductsBtn = document.getElementById("adminProductsBtn");

  if (!productsGrid || !adminTableBody || !productForm) return;

  let products = [];
  let usingFallbackProducts = false;

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE}/${path}`, {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      const error = new Error(data.error || "Error en la solicitud.");
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  function formatPrice(price) {
    const value = String(price ?? "").trim();
    if (!value) return "";
    return value.startsWith("$") ? value : `$${value}`;
  }

  function sanitizeProduct(product) {
    return {
      id: product?.id === null || product?.id === undefined || product?.id === "" ? null : Number(product.id),
      name: String(product?.nombre ?? product?.name ?? "").trim(),
      description: String(product?.descripcion ?? product?.description ?? "").trim(),
      price: String(product?.precio ?? product?.price ?? "").trim(),
      image: String(product?.imagen ?? product?.image ?? "").trim()
    };
  }

  function dedupeProducts(list) {
    const seen = new Set();
    const result = [];
    for (const item of list) {
      const key = item.id ? `id:${item.id}` : `name:${item.name}|${item.description}|${item.price}|${item.image}`.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(item);
    }
    return result;
  }

  function isAdminSession() {
    return Boolean(window.__zampedriSession?.user?.rol === "admin");
  }

  function ensureAdminAccess() {
    if (isAdminSession()) return true;
    window.alert("Solo el administrador puede gestionar productos. IniciÃƒÂ¡ sesiÃƒÂ³n como administrador.");
    return false;
  }

  function productImageMarkup(product) {
    const safeName = escapeHtml(product.name || "Producto");
    const safeImage = escapeHtml(product.image || "");
    if (safeImage) {
      return `
        <img 
          src="${safeImage}" 
          alt="${safeName}" 
          class="product-image"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        >
        <div class="product-image-placeholder" style="display:none;">
          <span>Imagen del producto</span>
        </div>
      `;
    }
    return `
      <div class="product-image-placeholder">
        <span>Imagen del producto</span>
      </div>
    `;
  }

  function renderProducts() {
    if (!products.length) {
      productsGrid.innerHTML = `
        <div class="col-12">
          <div class="alert alert-dark border-secondary mb-0">No hay productos cargados.</div>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = products
      .map((product) => {
        const name = escapeHtml(product.name);
        const description = escapeHtml(product.description);
        const price = escapeHtml(formatPrice(product.price));
        return `
          <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
            <article class="card product-card h-100">
              <div class="product-image-wrap">
                ${productImageMarkup(product)}
              </div>
              <div class="card-body d-flex flex-column">
                <h3 class="product-name">${name}</h3>
                <p class="product-description">${description || "&nbsp;"}</p>
                <div class="mt-auto">
                  <p class="product-price">${price}</p>
                  <button type="button" class="btn btn-danger w-100 buy-product-btn" data-product-id="${product.id ?? ""}">
                    Comprar
                  </button>
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join("");
  }

  function renderAdminTable() {
    adminTableBody.innerHTML = products
      .map((product, index) => {
        const imageLabel = product.image ? escapeHtml(product.image) : "<span class='text-secondary'>Sin imagen</span>";
        const idAttr = product.id ?? "";
        return `
          <tr>
            <td>
              <div class="fw-semibold">${escapeHtml(product.name)}</div>
              <div class="small text-secondary">${escapeHtml(product.description || "")}</div>
            </td>
            <td>${escapeHtml(formatPrice(product.price))}</td>
            <td class="small">${imageLabel}</td>
            <td class="text-end">
              <div class="d-inline-flex gap-2">
                <button type="button" class="btn btn-sm btn-outline-light" data-action="edit" data-id="${idAttr}" data-index="${index}">Editar</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${idAttr}" data-index="${index}">Borrar</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderProducts();
    renderAdminTable();
  }

  function clearForm() {
    productForm.reset();
    productIndexInput.value = "";
    document.getElementById("saveProductBtn").textContent = "Guardar producto";
  }

  function fillForm(product) {
    if (!product) return;
    productIndexInput.value = product.id === null || product.id === undefined ? "" : String(product.id);
    productNameInput.value = product.name;
    productPriceInput.value = product.price;
    productImageInput.value = product.image;
    productDescriptionInput.value = product.description;
    document.getElementById("saveProductBtn").textContent = "Actualizar producto";
    productNameInput.focus();
  }

  async function loadProducts() {
    try {
      const data = await apiRequest("productos_list.php", { method: "GET" });
      const list = Array.isArray(data.productos) ? data.productos.map(sanitizeProduct) : [];
      products = dedupeProducts(list.length ? list : defaultProducts.map(sanitizeProduct));
      usingFallbackProducts = !list.length;
      renderAll();
    } catch (error) {
      products = dedupeProducts(defaultProducts.map(sanitizeProduct));
      usingFallbackProducts = true;
      renderAll();
      console.warn("No se pudo cargar desde la BD. Se muestran productos por defecto.", error);
    }
  }

  async function upsertProductFromForm() {
    if (!ensureAdminAccess()) return;
    if (usingFallbackProducts) {
      window.alert("No se pudo conectar con la base de datos. ImportÃƒÂ¡ database.sql en phpMyAdmin y abrÃƒÂ­ la web desde http://localhost/PPPdiciembre/ para guardar cambios.");
      return;
    }

    const product = sanitizeProduct({
      id: productIndexInput.value === "" ? null : productIndexInput.value,
      name: productNameInput.value,
      price: productPriceInput.value,
      image: productImageInput.value,
      description: productDescriptionInput.value
    });

    if (!product.name || !product.price) return;

    const isEdit = Number.isInteger(product.id) && product.id > 0;
    const endpoint = isEdit ? "productos_update.php" : "productos_create.php";
    const payload = isEdit
      ? { id: product.id, nombre: product.name, descripcion: product.description, precio: product.price, imagen: product.image }
      : { nombre: product.name, descripcion: product.description, precio: product.price, imagen: product.image };

    try {
      await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      await loadProducts();
      clearForm();
    } catch (error) {
      window.alert(error.message || "No se pudo guardar el producto.");
    }
  }

  async function deleteProduct(id) {
    if (!ensureAdminAccess()) return;
    if (usingFallbackProducts) {
      window.alert("No se pudo conectar con la base de datos. No se pueden borrar productos en modo fallback.");
      return;
    }
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const ok = window.confirm(`Ã‚Â¿Borrar "${product.name}"?`);
    if (!ok) return;

    try {
      await apiRequest("productos_delete.php", {
        method: "POST",
        body: JSON.stringify({ id })
      });
      await loadProducts();
      if (String(productIndexInput.value) === String(id)) clearForm();
    } catch (error) {
      window.alert(error.message || "No se pudo borrar el producto.");
    }
  }

  function handleBuyClick() {}

  productForm.addEventListener("submit", (event) => {
    event.preventDefault();
    upsertProductFromForm();
  });

  clearProductFormBtn.addEventListener("click", clearForm);

  resetProductsBtn.addEventListener("click", () => {
    window.alert("Los productos se administran desde la base de datos. PodÃƒÂ©s editarlos o borrarlos desde esta tabla.");
  });

  adminTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const idRaw = button.dataset.id;
    const id = idRaw === "" || idRaw === "null" || idRaw === "undefined" ? null : Number(idRaw);
    const index = Number(button.dataset.index);
    const action = button.dataset.action;
    const product = Number.isInteger(id) && id > 0 ? products.find((p) => p.id === id) : products[index];
    if (action === "edit") {
      if (!ensureAdminAccess()) return;
      fillForm(product);
    }
    if (action === "delete") {
      if (!Number.isInteger(id) || id <= 0) {
        window.alert("Este producto es de la lista por defecto (sin BD). ImportÃƒÂ¡ la base de datos para gestionarlo.");
        return;
      }
      deleteProduct(id);
    }
  });

  productsGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".buy-product-btn");
    if (!button) return;
    handleBuyClick();
  });

  if (adminProductosModalEl) {
    adminProductosModalEl.addEventListener("show.bs.modal", (event) => {
      if (isAdminSession()) return;
      event.preventDefault();
      ensureAdminAccess();
    });
  }

  window.addEventListener("zampedri:session-changed", (event) => {
    const isAdmin = Boolean(event.detail?.user?.rol === "admin");
    if (adminProductsBtn) adminProductsBtn.classList.toggle("d-none", !isAdmin);
    if (!isAdmin) clearForm();
  });

  if (adminProductsBtn) {
    adminProductsBtn.classList.toggle("d-none", !isAdminSession());
  }

  loadProducts();
})();
