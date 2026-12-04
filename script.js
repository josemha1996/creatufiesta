// Variables Globales
let inventario = [];
let carrito = [];
let productoSeleccionadoParaFoto = null;
let ventasHoy = 0;

// 1. CARGAR EL XML
async function cargarInventario() {
    try {
        const response = await fetch('inventario.xml');
        const text = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "text/xml");
        
        const articulos = xmlDoc.getElementsByTagName("articulo");
        
        inventario = Array.from(articulos).map(art => {
            const getVal = (tag) => art.getElementsByTagName(tag)[0]?.textContent || "";
            return {
                codigo: getVal("codigo"),
                cantidad: parseInt(getVal("cantidad")),
                stockMinimo: parseInt(getVal("stockMinimo")) || 3,
                umi: getVal("umi"),
                descripcion: getVal("descripcion"),
                color: getVal("color"),
                precioReal: parseFloat(getVal("precioReal")),
                precio: parseFloat(getVal("precio")),
                precioPublico: parseFloat(getVal("precioPublico")),
                nota: getVal("nota"),
                foto: null // Se llenará después con la URL del Blob
            };
        });

        // Cargar fotos desde IndexedDB en paralelo
        await Promise.all(inventario.map(async (producto) => {
            const url = await cargarFotoComoURL(producto.codigo);
            if (url) producto.foto = url;
        }));

        // Actualizar UI inicial
        actualizarEstadisticas();
        renderizarInventario();
        renderizarVender();
        renderizarPrecios();
        renderizarStockBajo();
        
    } catch (error) {
        console.error("Error cargando el XML:", error);
        showToast("No se pudo cargar el inventario.", "error", 5000);
    }
}

// 2. NAVEGACIÓN
function cambiarVista(vista) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${vista}`).classList.add('active');
    
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.remove('active'));
    // El botón clickeado se marca como activo (simplificado)
    event.currentTarget.classList.add('active');
}

// 3. ESTADÍSTICAS
function actualizarEstadisticas() {
    let totalProductos = inventario.length;
    let totalUnidades = 0;
    let valorInventario = 0;
    let stockBajo = 0;

    inventario.forEach(p => {
        totalUnidades += p.cantidad;
        valorInventario += (p.precioPublico * p.cantidad);
        const min = p.stockMinimo || 3;
        if (p.cantidad <= min) stockBajo++;
    });

    document.getElementById('total-productos').innerText = totalProductos;
    document.getElementById('total-unidades').innerText = `${totalUnidades} unidades`;
    document.getElementById('valor-inventario').innerText = `$${valorInventario.toFixed(2)}`;
    document.getElementById('stock-bajo').innerText = stockBajo;
    document.getElementById('ventas-hoy').innerText = ventasHoy;
    document.getElementById('count-inventario').innerText = totalProductos;
}

// 4. RENDERIZAR LISTAS
function crearTarjetaHTML(producto, tipoVista) {
    const fotoHTML = producto.foto 
        ? `<img src="${producto.foto}" alt="foto">` 
        : `<i class="ph ph-package"></i>`;
    
    const min = producto.stockMinimo || 3;
    const badgeStock = producto.cantidad <= min 
        ? `<span class="badge-stock">${producto.cantidad} disp.</span>` 
        : '';

    if (tipoVista === 'vender') {
        return `
            <div class="item-card" onclick="agregarAlCarrito('${producto.codigo}')">
                <div class="img-box">${fotoHTML}</div>
                <div class="info">
                    <h4>${producto.descripcion}</h4>
                    <div class="price">$${producto.precioPublico}</div>
                    <small>${producto.cantidad} disp.</small>
                </div>
            </div>
        `;
    }

    if (tipoVista === 'precios') {
        return `
            <div class="item-card">
                <div class="img-box">${fotoHTML}</div>
                <div class="info">
                    <h4>${producto.descripcion}</h4>
                    <p>${producto.codigo} · ${producto.color}</p>
                </div>
                <div style="text-align:right;">
                    <div class="price">$${producto.precioPublico}</div>
                    <small style="font-size:10px; color:#888;">${producto.umi.toUpperCase()}</small>
                </div>
            </div>
        `;
    }

    // Vista Inventario (Default)
 return `
        <div class="item-card" onclick="abrirDetalle('${producto.codigo}')">
            <div class="img-box">${fotoHTML}</div>
            <div class="info">
                <h4>${producto.descripcion}</h4>
                <p>${producto.codigo} · ${producto.color}</p>
                <div style="display:flex; align-items:center; gap:10px; margin-top:5px;">
                    <span class="price">$${producto.precioPublico}</span>
                    ${badgeStock}
                </div>
            </div>
            <i class="ph ph-caret-right" style="color:#ccc; font-size:18px;"></i>
        </div>
    `;
}

function renderizarInventario(filtro = "") {
    const contenedor = document.getElementById('lista-inventario');
    const filtrados = inventario.filter(p => 
        p.descripcion.toLowerCase().includes(filtro.toLowerCase()) || 
        p.codigo.includes(filtro) ||
        p.color.toLowerCase().includes(filtro.toLowerCase())
    );
    contenedor.innerHTML = filtrados.map(p => crearTarjetaHTML(p, 'inventario')).join('');
}

function renderizarVender(filtro = "") {
    const contenedor = document.getElementById('lista-vender');
    const filtrados = inventario.filter(p => 
        p.descripcion.toLowerCase().includes(filtro.toLowerCase()) || 
        p.codigo.includes(filtro)
    );
    contenedor.innerHTML = filtrados.map(p => crearTarjetaHTML(p, 'vender')).join('');
}

function renderizarPrecios(filtro = "") {
    const contenedor = document.getElementById('lista-precios');
    const filtrados = inventario.filter(p => 
        p.descripcion.toLowerCase().includes(filtro.toLowerCase()) || 
        p.codigo.includes(filtro) ||
        p.color.toLowerCase().includes(filtro.toLowerCase())
    );
    contenedor.innerHTML = filtrados.map(p => crearTarjetaHTML(p, 'precios')).join('');
}

function renderizarStockBajo() {
    const contenedor = document.getElementById('lista-stock-bajo');
    const bajos = inventario.filter(p => p.cantidad <= (p.stockMinimo || 3)).slice(0, 3);
    contenedor.innerHTML = bajos.map(p => crearTarjetaHTML(p, 'inventario')).join('');
}

// 5. FILTROS DE BÚSQUEDA
function filtrarInventario() {
    const filtro = document.getElementById('search-inventario').value;
    renderizarInventario(filtro);
}
function filtrarVender() {
    const filtro = document.getElementById('search-vender').value;
    renderizarVender(filtro);
}
function filtrarPrecios() {
    const filtro = document.getElementById('search-precios').value;
    renderizarPrecios(filtro);
}

// 6. ESCÁNER Y VENTAS
let html5QrCode = null; // Variable global para controlar la cámara

function abrirEscaner() {
    document.getElementById('modal-escaner').classList.remove('hidden');
    document.getElementById('input-codigo').value = "";
    
    // Iniciar la cámara
    if (html5QrCode) return; // Si ya está activa, no hacer nada

    html5QrCode = new Html5Qrcode("lector-camara");
    const config = { 
        fps: 10, 
        qrbox: { width: 250, height: 150 } // Un rectángulo ancho para códigos de barras
    };

    html5QrCode.start(
        { facingMode: "environment" }, // Preferir cámara trasera
        config,
        (decodedText) => {
            // Al detectar un código:
            document.getElementById('input-codigo').value = decodedText;
            // Opcional: detener la cámara y buscar automáticamente
            cerrarEscaner(); 
            procesarCodigoEscaneado();
        },
        (errorMessage) => {
            // Los errores de escaneo son normales (ej. cuando no hay código en el cuadro), se ignoran.
        }
    ).catch((err) => {
        console.error("Error al iniciar la cámara:", err);
        showToast("No se pudo acceder a la cámara. Revisa los permisos.", "error");
    });
}

function cerrarEscaner() {
    document.getElementById('modal-escaner').classList.add('hidden');
    if (html5QrCode) {
        html5QrCode.stop().then(() => {
            html5QrCode.clear(); // Limpia el contenedor del video
            html5QrCode = null;
        }).catch(err => {
            console.error("Error al detener la cámara:", err);
            html5QrCode = null;
        });
    }
}

function procesarCodigoEscaneado() {
    const codigo = document.getElementById('input-codigo').value.trim();
    if (!codigo) {
        showToast("Ingresa o escanea un código", "warning");
        return;
    }
    
    const producto = inventario.find(p => p.codigo === codigo);
    
    if (!producto) {
        showToast(`Código ${codigo} no encontrado`, "error");
        return;
    }

    // Detectar qué vista está activa
    const vistaActiva = document.querySelector('.view.active').id;

    cerrarEscaner();

    if (vistaActiva === 'view-inventario') {
        // En Inventario: filtrar la lista por ese código y abrir el detalle
        document.getElementById('search-inventario').value = codigo;
        toggleClearBtn(document.getElementById('search-inventario')); 
        renderizarInventario(codigo);
        showToast(`Encontrado: ${producto.descripcion}`, "success");
        // Opcional: abrir directamente el detalle
        setTimeout(() => abrirDetalle(codigo), 300);

    } else if (vistaActiva === 'view-vender') {
        // En Vender: agregar al carrito directamente
        agregarAlCarrito(codigo);

    } else if (vistaActiva === 'view-precios') {
        // En Precios: filtrar por ese código
        document.getElementById('search-precios').value = codigo;
        toggleClearBtn(document.getElementById('search-precios'));
        renderizarPrecios(codigo);
        showToast(`Precio: $${producto.precioPublico}`, "info", 4000);

    } else {
        // En Inicio u otra vista: mostrar info rápida
        showToast(`${producto.descripcion} — $${producto.precioPublico}`, "info", 4000);
    }
}

function agregarAlCarrito(codigo) {
    const productoOriginal = inventario.find(p => p.codigo === codigo);
    if (!productoOriginal) return;

    // Verificar si ya está en el carrito
    const enCarrito = carrito.find(item => item.codigo === codigo);
    const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;

    if (productoOriginal.cantidad <= cantidadEnCarrito) {
        showToast("No hay más stock disponible", "warning");
        return;
    }

    if (enCarrito) {
        enCarrito.cantidad++;
    } else {
        carrito.push({ ...productoOriginal, cantidad: 1 });
    }

    actualizarCarritoUI();
}

// Actualiza barra flotante e ícono
function actualizarCarritoUI() {
    const totalArticulos = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    const totalPrecio = carrito.reduce((sum, item) => sum + (item.precioPublico * item.cantidad), 0);

    document.getElementById('cart-count').innerText = totalArticulos;
    
    const barra = document.getElementById('barra-venta');
    if (totalArticulos > 0) {
        barra.classList.remove('hidden');
        document.getElementById('barra-cantidad').innerText = totalArticulos;
        document.getElementById('barra-total').innerText = `$${totalPrecio.toFixed(2)}`;
    } else {
        barra.classList.add('hidden');
    }
}

// 7. SUBIR FOTOS (Usando LocalStorage para simular BD)
function abrirModalFoto(codigo) {
    productoSeleccionadoParaFoto = codigo;
    const producto = inventario.find(p => p.codigo === codigo);
    document.getElementById('foto-producto-nombre').innerText = producto.descripcion;
    document.getElementById('modal-foto').classList.remove('hidden');
}

function cerrarModalFoto() {
    document.getElementById('modal-foto').classList.add('hidden');
    document.getElementById('input-foto').value = "";
}

function guardarFoto() {
    const fileInput = document.getElementById('input-foto');
    if (fileInput.files.length === 0) return showToast("Selecciona una imagen", "warning");

    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const base64Image = e.target.result;
        // Guardar en LocalStorage (Nota: LocalStorage tiene límite de ~5MB, ideal para pocas fotos)
        localStorage.setItem(`foto_${productoSeleccionadoParaFoto}`, base64Image);
        
        // Actualizar en memoria
        const producto = inventario.find(p => p.codigo === productoSeleccionadoParaFoto);
        producto.foto = base64Image;

        // Refrescar vistas
        renderizarInventario();
        renderizarVender();
        renderizarPrecios();
        renderizarStockBajo();
        
        cerrarModalFoto();
        showToast("Foto guardada correctamente", "success");
    };
    
    reader.readAsDataURL(file);
}

// 8. EXPORTAR XML (Para descargar el estado actual)
function exportarXML() {
    let xmlString = `<?xml version="1.0" encoding="UTF-8"?>\n<inventario>\n`;
    inventario.forEach(p => {
        xmlString += `    <articulo>\n`;
        xmlString += `        <codigo>${p.codigo}</codigo>\n`;
        xmlString += `        <cantidad>${p.cantidad}</cantidad>\n`;
        xmlString += `        <stockMinimo>${p.stockMinimo || 3}</stockMinimo>\n`;
        xmlString += `        <umi>${p.umi}</umi>\n`;
        xmlString += `        <descripcion>${p.descripcion}</descripcion>\n`;
        xmlString += `        <color>${p.color}</color>\n`;
        xmlString += `        <precioReal>${p.precioReal.toFixed(2)}</precioReal>\n`;
        xmlString += `        <precio>${p.precio.toFixed(2)}</precio>\n`;
        xmlString += `        <precioPublico>${p.precioPublico.toFixed(2)}</precioPublico>\n`;
        if(p.nota) xmlString += `        <nota>${p.nota}</nota>\n`;
        xmlString += `    </articulo>\n`;
    });
    xmlString += `</inventario>`;

    const blob = new Blob([xmlString], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventario_actualizado.xml";
    a.click();
    URL.revokeObjectURL(url);
}

// ================= LÓGICA DEL RESUMEN DE VENTA =================
function abrirResumenVenta() {
    if (carrito.length === 0) return;
    document.getElementById('modal-resumen').classList.remove('hidden');
    renderizarCarrito();
}

function cerrarResumenVenta() {
    document.getElementById('modal-resumen').classList.add('hidden');
}

function renderizarCarrito() {
    const contenedor = document.getElementById('lista-carrito');
    let total = 0;
    let articulos = 0;

    if (carrito.length === 0) {
        contenedor.innerHTML = `<p style="text-align:center; color:#888; margin-top:50px;">El carrito está vacío</p>`;
    } else {
        contenedor.innerHTML = carrito.map(item => {
            total += item.precioPublico * item.cantidad;
            articulos += item.cantidad;
            const fotoHTML = item.foto ? `<img src="${item.foto}">` : `<i class="ph ph-package"></i>`;
            
            return `
                <div class="carrito-item">
                    <div class="img-box">${fotoHTML}</div>
                    <div class="info">
                        <h4>${item.descripcion}</h4>
                        <div class="price">$${item.precioPublico}</div>
                        <div class="cantidad-control">
                            <button onclick="cambiarCantidadCarrito('${item.codigo}', -1)">−</button>
                            <span>${item.cantidad}</span>
                            <button onclick="cambiarCantidadCarrito('${item.codigo}', 1)">+</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    document.getElementById('resumen-articulos').innerText = articulos;
    document.getElementById('resumen-total').innerText = `$${total.toFixed(2)}`;

     if (document.querySelector('.pago-btn.active').getAttribute('data-metodo') === 'Efectivo') {
        calcularCambio();
    }
}

function cambiarCantidadCarrito(codigo, cambio) {
    const itemCarrito = carrito.find(i => i.codigo === codigo);
    const productoInventario = inventario.find(p => p.codigo === codigo);
    if (!itemCarrito) return;

    const nuevaCantidad = itemCarrito.cantidad + cambio;

    if (nuevaCantidad <= 0) {
        // Eliminar del carrito
        carrito = carrito.filter(i => i.codigo !== codigo);
    } else if (nuevaCantidad > productoInventario.cantidad) {
        showToast("No hay más stock disponible", "warning");
        return;
    } else {
        itemCarrito.cantidad = nuevaCantidad;
    }

    renderizarCarrito();
    actualizarCarritoUI();
}

function vaciarCarrito() {
    showConfirm(
        "¿Vaciar la venta?",
        "Se eliminarán todos los productos del carrito actual.",
        (ok) => {
            if (!ok) return;
            carrito = [];
            renderizarCarrito();
            actualizarCarritoUI();
            cerrarResumenVenta();
            showToast("Carrito vaciado", "info");
        }
    );
}
// ================= LÓGICA DE PAGO Y CAMBIO =================

// Al seleccionar un método de pago
function seleccionarPago(boton) {
    document.querySelectorAll('.pago-btn').forEach(b => b.classList.remove('active'));
    boton.classList.add('active');

    const metodo = boton.getAttribute('data-metodo');
    const panelEfectivo = document.getElementById('panel-efectivo');
    const inputEfectivo = document.getElementById('input-pago-efectivo');

    if (metodo === 'Efectivo') {
        panelEfectivo.classList.remove('hidden');
        inputEfectivo.focus();
        calcularCambio(); // Recalcular por si hay algo escrito
    } else {
        panelEfectivo.classList.add('hidden');
        inputEfectivo.value = ""; // Limpiar el campo
        // Si no es efectivo, el botón siempre está habilitado
        document.getElementById('btn-cobrar').disabled = false;
        document.getElementById('cambio-row').style.display = 'none';
    }
}

// Calcular cambio en tiempo real
function calcularCambio() {
    const total = carrito.reduce((sum, item) => sum + (item.precioPublico * item.cantidad), 0);
    const input = document.getElementById('input-pago-efectivo');
    const pago = parseFloat(input.value) || 0;
    
    const cambioRow = document.getElementById('cambio-row');
    const textoCambio = document.getElementById('texto-cambio');
    const btnCobrar = document.getElementById('btn-cobrar');

    cambioRow.style.display = 'flex'; // Mostrar la fila de cambio

    if (pago === 0) {
        // Si no se ha ingresado nada, solo mostrar $0 y bloquear botón
        textoCambio.innerText = '$0.00';
        textoCambio.classList.remove('error');
        btnCobrar.disabled = true;
        return;
    }

    const cambio = pago - total;

    if (cambio >= 0) {
        // Pago suficiente
        textoCambio.innerText = `$${cambio.toFixed(2)}`;
        textoCambio.classList.remove('error');
        btnCobrar.disabled = false;
    } else {
        // Falta dinero
        textoCambio.innerText = `Falta $${Math.abs(cambio).toFixed(2)}`;
        textoCambio.classList.add('error');
        btnCobrar.disabled = true;
    }
}

// ================= COBRAR VENTA (Actualizado) =================
function cobrarVenta() {
    if (carrito.length === 0) return showToast("El carrito está vacío", "info");

    const metodo = document.querySelector('.pago-btn.active').getAttribute('data-metodo');
    const total = carrito.reduce((sum, i) => sum + (i.precioPublico * i.cantidad), 0);
    
    let pagoCon = total;
    let cambio = 0;

    // Validación extra si es efectivo
    if (metodo === 'Efectivo') {
        pagoCon = parseFloat(document.getElementById('input-pago-efectivo').value) || 0;
        if (pagoCon < total) {
            return showToast("El pago en efectivo es insuficiente", "error");
        }
        cambio = pagoCon - total;
    }

    // 1. Descontar stock del inventario
    carrito.forEach(itemCarrito => {
        const producto = inventario.find(p => p.codigo === itemCarrito.codigo);
        if (producto) {
            producto.cantidad -= itemCarrito.cantidad;
        }
    });

    // 2. Registrar la venta con los detalles del pago
    ventasHoy++;
    const venta = {
        fecha: new Date().toISOString(),
        metodo: metodo,
        total: total,
        pagoCon: pagoCon,
        cambio: cambio,
        items: JSON.parse(JSON.stringify(carrito))
    };
    let historial = JSON.parse(localStorage.getItem('historial_ventas') || '[]');
    historial.push(venta);
    localStorage.setItem('historial_ventas', JSON.stringify(historial));

    // 3. Refrescar la UI
    carrito = [];
    actualizarCarritoUI();
    cerrarResumenVenta();
    
    // Limpiar campo de efectivo
    document.getElementById('input-pago-efectivo').value = "";
    document.getElementById('texto-cambio').innerText = "$0.00";
    document.getElementById('cambio-row').style.display = 'none';

    actualizarEstadisticas();
    renderizarInventario();
    renderizarVender();
    renderizarPrecios();
    renderizarStockBajo();

    // 4. Mensaje final
    let mensaje = `✅ Venta registrada con éxito.\nMétodo: ${metodo}\nTotal: $${total.toFixed(2)}`;
    if (metodo === 'Efectivo') {
        mensaje += `\nPagó con: $${pagoCon.toFixed(2)}\nCambio: $${cambio.toFixed(2)}`;
    }
    showToast(mensaje, "success");
}

function cobrarVenta() {
    if (carrito.length === 0) return showToast("El carrito está vacío", "info");

    const metodo = document.querySelector('.pago-btn.active').innerText;
    const total = carrito.reduce((sum, i) => sum + (i.precioPublico * i.cantidad), 0);

    // 1. Descontar stock del inventario
    carrito.forEach(itemCarrito => {
        const producto = inventario.find(p => p.codigo === itemCarrito.codigo);
        if (producto) {
            producto.cantidad -= itemCarrito.cantidad;
        }
    });

    // 2. Registrar la venta (aquí podrías guardarlo en LocalStorage o un backend)
    ventasHoy++;
    const venta = {
        fecha: new Date().toISOString(),
        metodo: metodo,
        total: total,
        items: JSON.parse(JSON.stringify(carrito))
    };
    let historial = JSON.parse(localStorage.getItem('historial_ventas') || '[]');
    historial.push(venta);
    localStorage.setItem('historial_ventas', JSON.stringify(historial));

    // 3. Refrescar toda la UI
    carrito = [];
    actualizarCarritoUI();
    cerrarResumenVenta();
    actualizarEstadisticas();
    renderizarInventario();
    renderizarVender();
    renderizarPrecios();
    renderizarStockBajo();

    showToast(`Venta registrada con éxito.\nMétodo: ${metodo}\nTotal: $${total.toFixed(2)}`, "success")
}

// ================= DETALLE / EDICIÓN DE PRODUCTO =================
let productoEditando = null;
let fotoTemporalDetalle = null; // Base64 nueva foto (o null si no cambió)

async function abrirDetalle(codigo) {
    const producto = inventario.find(p => p.codigo === codigo);
    if (!producto) return;

    productoEditando = codigo;
    fotoTemporalDetalle = null; // Resetear

    document.getElementById('detalle-titulo').innerText = producto.descripcion;
    document.getElementById('detalle-codigo').innerText = `Código: ${producto.codigo}`;

    const fotoBox = document.getElementById('detalle-foto-box');
    const urlFoto = producto.foto || await cargarFotoComoURL(codigo);
    if (urlFoto) {
        fotoBox.innerHTML = `<img src="${urlFoto}" alt="foto">`;
    } else {
        fotoBox.innerHTML = `<i class="ph ph-camera"></i><span>Toca para subir foto</span>`;
    }
    document.getElementById('input-foto-detalle').value = "";

    // ... cargar los campos del formulario ...
    document.getElementById('edit-descripcion').value = producto.descripcion;
    document.getElementById('edit-color').value = producto.color;
    document.getElementById('edit-umi').value = producto.umi;
    document.getElementById('edit-cantidad').value = producto.cantidad;
    document.getElementById('edit-stockMinimo').value = producto.stockMinimo || 3;
    document.getElementById('edit-nota').value = producto.nota || "";
    document.getElementById('edit-precioReal').value = producto.precioReal;
    document.getElementById('edit-precio').value = producto.precio;
    document.getElementById('edit-precioPublico').value = producto.precioPublico;

    actualizarGananciaDetalle();
    document.getElementById('modal-detalle').classList.remove('hidden');
}

function cerrarDetalle() {
    document.getElementById('modal-detalle').classList.add('hidden');
    // Liberar URL temporal si no se guardó
    if (fotoTemporalDetalle && fotoTemporalDetalle.url) {
        URL.revokeObjectURL(fotoTemporalDetalle.url);
    }
    productoEditando = null;
    fotoTemporalDetalle = null;
}

// Calcular ganancia en vivo
function actualizarGananciaDetalle() {
    const cantidad = parseFloat(document.getElementById('edit-cantidad').value) || 0;
    const precioPub = parseFloat(document.getElementById('edit-precioPublico').value) || 0;
    const precio = parseFloat(document.getElementById('edit-precio').value) || 0;

    const gananciaTotal = (precioPub - precio) * cantidad;
    const pct = precio > 0 ? ((precioPub - precio) / precio) * 100 : 0;

    document.getElementById('edit-ganancia').value =
        `$${gananciaTotal.toFixed(2)} (${pct.toFixed(1)}%)`;
}

// Escuchar cambios en los campos de precio/cantidad
['edit-cantidad', 'edit-precioPublico', 'edit-precio'].forEach(id => {
    document.addEventListener('DOMContentLoaded', () => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', actualizarGananciaDetalle);
    });
});
// Alternativa más robusta: llamarlo desde oninput en el HTML
// (ya lo dejamos con listener global, pero si no funciona, pon oninput="actualizarGananciaDetalle()" en cada input)

// Previsualizar foto nueva

function previsualizarFotoDetalle(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Liberar URL temporal anterior si existía
    if (fotoTemporalDetalle && fotoTemporalDetalle.url) {
        URL.revokeObjectURL(fotoTemporalDetalle.url);
    }

    const url = URL.createObjectURL(file);
    fotoTemporalDetalle = { file: file, url: url };

    const fotoBox = document.getElementById('detalle-foto-box');
    fotoBox.innerHTML = `<img src="${url}" alt="foto">`;
}

// Guardar cambios
async function guardarDetalle() {
    if (!productoEditando) return;
    const producto = inventario.find(p => p.codigo === productoEditando);
    if (!producto) return;

    // ... validaciones (descripción, cantidad, precios) ...

    producto.descripcion = document.getElementById('edit-descripcion').value.trim();
    producto.color = document.getElementById('edit-color').value.trim();
    producto.umi = document.getElementById('edit-umi').value;
    producto.cantidad = parseInt(document.getElementById('edit-cantidad').value) || 0;
    producto.stockMinimo = parseInt(document.getElementById('edit-stockMinimo').value) || 3;
    producto.nota = document.getElementById('edit-nota').value.trim();
    producto.precioReal = parseFloat(document.getElementById('edit-precioReal').value) || 0;
    producto.precio = parseFloat(document.getElementById('edit-precio').value) || 0;
    producto.precioPublico = parseFloat(document.getElementById('edit-precioPublico').value) || 0;

    // Guardar foto si cambió
    if (fotoTemporalDetalle && fotoTemporalDetalle.file) {
        try {
            await guardarFotoDB(producto.codigo, fotoTemporalDetalle.file);
            // Liberar URL temporal y cachear nueva URL
            liberarFotoURL(producto.codigo);
            const newUrl = URL.createObjectURL(fotoTemporalDetalle.file);
            objectURLsCache.set(producto.codigo, newUrl);
            producto.foto = newUrl;
        } catch (e) {
            showToast("No se pudo guardar la foto", "error");
            return;
        }
    }

    // Refrescar todo
    renderizarInventario();
    renderizarVender();
    renderizarPrecios();
    renderizarStockBajo();
    actualizarEstadisticas();

    cerrarDetalle();
    showToast("Cambios guardados correctamente", "success");
}



// Eliminar producto (con confirmación)
function eliminarProducto() {
    if (!productoEditando) return;
    const producto = inventario.find(p => p.codigo === productoEditando);
    if (!producto) return;

    showConfirm(
        "¿Eliminar producto?",
        `"${producto.descripcion}" se eliminará permanentemente.`,
        async (ok) => {
            if (!ok) return;
            inventario = inventario.filter(p => p.codigo !== productoEditando);
            await eliminarFotoDB(producto.codigo);
            liberarFotoURL(producto.codigo);
            renderizarInventario();
            renderizarVender();
            renderizarPrecios();
            renderizarStockBajo();
            actualizarEstadisticas();
            cerrarDetalle();
            showToast("Producto eliminado", "success");
        }
    );
}

// ================= SISTEMA DE TOASTS =================
function showToast(mensaje, tipo = 'info', duracion = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const iconos = {
        success: 'ph-check-circle',
        error: 'ph-x-circle',
        info: 'ph-info',
        warning: 'ph-warning'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.innerHTML = `
        <i class="ph ${iconos[tipo] || iconos.info}"></i>
        <div class="toast-message">${mensaje}</div>
    `;

    container.appendChild(toast);

    // Auto-eliminar
    const timeout = setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, duracion);

    // Permitir cerrar al tocar
    toast.addEventListener('click', () => {
        clearTimeout(timeout);
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    });
}

let confirmCallback = null;

function showConfirm(titulo, mensaje, callback) {
    document.getElementById('confirm-titulo').innerText = titulo;
    document.getElementById('confirm-mensaje').innerText = mensaje;
    document.getElementById('modal-confirm').classList.remove('hidden');
    confirmCallback = callback;
}

function cerrarConfirm(respuesta) {
    document.getElementById('modal-confirm').classList.add('hidden');
    if (confirmCallback) confirmCallback(respuesta);
    confirmCallback = null;
}

// ================= NUEVO PRODUCTO =================
let fotoTemporalNuevo = null;

function abrirNuevoProducto() {
    fotoTemporalNuevo = null;
    
    // Limpiar campos
    document.getElementById('nuevo-codigo').value = "";
    document.getElementById('nuevo-descripcion').value = "";
    document.getElementById('nuevo-color').value = "";
    document.getElementById('nuevo-umi').value = "Pieza";
    document.getElementById('nuevo-cantidad').value = 0;
    document.getElementById('nuevo-stockMinimo').value = 3;
    document.getElementById('nuevo-precioReal').value = 0;
    document.getElementById('nuevo-precio').value = 0;
    document.getElementById('nuevo-precioPublico').value = 0;
    document.getElementById('nuevo-nota').value = "";
    document.getElementById('input-foto-nuevo').value = "";

    // Reset foto box
    document.getElementById('nuevo-foto-box').innerHTML = `
        <i class="ph ph-camera"></i>
        <span>Toca para subir foto</span>
    `;

    document.getElementById('modal-nuevo').classList.remove('hidden');
    
    // Enfocar el código
    setTimeout(() => document.getElementById('nuevo-codigo').focus(), 300);
}

function cerrarNuevoProducto() {
    document.getElementById('modal-nuevo').classList.add('hidden');
    if (fotoTemporalNuevo && fotoTemporalNuevo.url) {
        URL.revokeObjectURL(fotoTemporalNuevo.url);
    }
    fotoTemporalNuevo = null;
}

function previsualizarFotoNuevo(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (fotoTemporalNuevo && fotoTemporalNuevo.url) {
        URL.revokeObjectURL(fotoTemporalNuevo.url);
    }

    const url = URL.createObjectURL(file);
    fotoTemporalNuevo = { file, url };
    document.getElementById('nuevo-foto-box').innerHTML = `<img src="${url}" alt="foto">`;
}

async function guardarNuevoProducto() {
    const codigo = document.getElementById('nuevo-codigo').value.trim();
    const descripcion = document.getElementById('nuevo-descripcion').value.trim();

    if (!codigo) return showToast("El código es obligatorio", "error");
    if (!descripcion) return showToast("La descripción es obligatoria", "error");
    if (inventario.some(p => p.codigo === codigo)) {
        return showToast("Ya existe un producto con ese código", "error");
    }

    const nuevoProducto = {
        codigo,
        cantidad: parseInt(document.getElementById('nuevo-cantidad').value) || 0,
        stockMinimo: parseInt(document.getElementById('nuevo-stockMinimo').value) || 3,
        umi: document.getElementById('nuevo-umi').value,
        descripcion,
        color: document.getElementById('nuevo-color').value.trim() || "—",
        precioReal: parseFloat(document.getElementById('nuevo-precioReal').value) || 0,
        precio: parseFloat(document.getElementById('nuevo-precio').value) || 0,
        precioPublico: parseFloat(document.getElementById('nuevo-precioPublico').value) || 0,
        nota: document.getElementById('nuevo-nota').value.trim(),
        foto: null
    };

    // Guardar foto en IndexedDB
    if (fotoTemporalNuevo && fotoTemporalNuevo.file) {
        try {
            await guardarFotoDB(codigo, fotoTemporalNuevo.file);
            const url = URL.createObjectURL(fotoTemporalNuevo.file);
            objectURLsCache.set(codigo, url);
            nuevoProducto.foto = url;
        } catch (e) {
            showToast("No se pudo guardar la foto", "error");
        }
    }

    inventario.push(nuevoProducto);

    renderizarInventario();
    renderizarVender();
    renderizarPrecios();
    renderizarStockBajo();
    actualizarEstadisticas();

    cerrarNuevoProducto();
    showToast(`Producto "${descripcion}" creado`, "success");
}

// ================= GENERAR CÓDIGO ALEATORIO ÚNICO =================
function generarCodigoAleatorio() {
    const input = document.getElementById('nuevo-codigo');
    let codigo;
    let intentos = 0;
    const MAX_INTENTOS = 100; // Por seguridad, para evitar bucle infinito

    do {
        // Genera un número entre 10000000000 y 99999999999 (11 dígitos, sin empezar en 0)
        codigo = Math.floor(10000000000 + Math.random() * 90000000000).toString();
        intentos++;
    } while (inventario.some(p => p.codigo === codigo) && intentos < MAX_INTENTOS);

    if (intentos >= MAX_INTENTOS) {
        return showToast("No se pudo generar un código único. Intenta de nuevo.", "error");
    }

    input.value = codigo;
    
    // Feedback visual: resaltar el input brevemente
    input.style.transition = "background 0.3s";
    input.style.background = "#fff0e6";
    setTimeout(() => { input.style.background = ""; }, 400);

    showToast(`Código generado: ${codigo}`, "info", 2000);
}

// ================= BÚSQUEDA: LIMPIAR =================

// Muestra u oculta el botón de limpiar según haya texto
function toggleClearBtn(input) {
    const btnClear = input.parentElement.querySelector('.btn-clear');
    if (input.value.trim().length > 0) {
        btnClear.classList.remove('hidden');
    } else {
        btnClear.classList.add('hidden');
    }
    // Ejecuta el filtro correspondiente
    const id = input.id;
    if (id === 'search-inventario') filtrarInventario();
    if (id === 'search-vender') filtrarVender();
    if (id === 'search-precios') filtrarPrecios();
}

// Limpia el input y re-renderiza
function limpiarBusqueda(inputId, renderFn) {
    const input = document.getElementById(inputId);
    input.value = "";
    input.focus();
    renderFn();
    // Ocultar el botón
    const btnClear = input.parentElement.querySelector('.btn-clear');
    if (btnClear) btnClear.classList.add('hidden');
}

// ================= INDEXEDDB: GESTIÓN DE FOTOS =================
const DB_NAME = 'MiInventarioDB';
const DB_VERSION = 1;
const STORE_FOTOS = 'fotos';
let dbInstance = null;

// Abrir (o crear) la base de datos
function abrirDB() {
    return new Promise((resolve, reject) => {
        if (dbInstance) return resolve(dbInstance);

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_FOTOS)) {
                db.createObjectStore(STORE_FOTOS); // key = código, value = Blob
            }
        };

        request.onsuccess = (event) => {
            dbInstance = event.target.result;
            resolve(dbInstance);
        };

        request.onerror = (event) => {
            console.error("Error abriendo IndexedDB:", event.target.error);
            reject(event.target.error);
        };
    });
}

// Guardar una foto (Blob/File) por código de producto
async function guardarFotoDB(codigo, blob) {
    const db = await abrirDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FOTOS, 'readwrite');
        const store = tx.objectStore(STORE_FOTOS);
        const req = store.put(blob, codigo);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
    });
}

// Obtener la foto (Blob) por código
async function obtenerFotoDB(codigo) {
    const db = await abrirDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FOTOS, 'readonly');
        const store = tx.objectStore(STORE_FOTOS);
        const req = store.get(codigo);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
    });
}

// Eliminar la foto por código
async function eliminarFotoDB(codigo) {
    const db = await abrirDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FOTOS, 'readwrite');
        const store = tx.objectStore(STORE_FOTOS);
        const req = store.delete(codigo);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
    });
}

// Obtener todas las claves (códigos) que tienen foto
async function obtenerTodasLasClavesFotos() {
    const db = await abrirDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FOTOS, 'readonly');
        const store = tx.objectStore(STORE_FOTOS);
        const req = store.getAllKeys();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

// Cache de objectURLs para liberarlas luego (evita fugas de memoria)
const objectURLsCache = new Map(); // codigo -> objectURL

async function cargarFotoComoURL(codigo) {
    // Si ya está en cache, devolverlo
    if (objectURLsCache.has(codigo)) {
        return objectURLsCache.get(codigo);
    }
    const blob = await obtenerFotoDB(codigo);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    objectURLsCache.set(codigo, url);
    return url;
}

function liberarFotoURL(codigo) {
    if (objectURLsCache.has(codigo)) {
        URL.revokeObjectURL(objectURLsCache.get(codigo));
        objectURLsCache.delete(codigo);
    }
}

function liberarTodasLasURLs() {
    objectURLsCache.forEach(url => URL.revokeObjectURL(url));
    objectURLsCache.clear();
}

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', cargarInventario);

window.addEventListener('beforeunload', () => {
    liberarTodasLasURLs();
});
