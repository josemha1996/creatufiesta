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
                umi: getVal("umi"),
                descripcion: getVal("descripcion"),
                color: getVal("color"),
                precioReal: parseFloat(getVal("precioReal")),
                precio: parseFloat(getVal("precio")),
                precioPublico: parseFloat(getVal("precioPublico")),
                nota: getVal("nota"),
                foto: localStorage.getItem(`foto_${getVal("codigo")}`) || null // Busca si hay foto guardada
            };
        });

        // Actualizar UI inicial
        actualizarEstadisticas();
        renderizarInventario();
        renderizarVender();
        renderizarPrecios();
        renderizarStockBajo();
        
    } catch (error) {
        console.error("Error cargando el XML:", error);
        alert("Asegúrate de estar ejecutando esto en un servidor local (Live Server) y que inventario.xml esté en la misma carpeta.");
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
        if (p.cantidad <= 3) stockBajo++;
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
    
    const badgeStock = producto.cantidad <= 3 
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
        <div class="item-card">
            <div class="img-box">${fotoHTML}</div>
            <div class="info">
                <h4>${producto.descripcion}</h4>
                <p>${producto.codigo} · ${producto.color}</p>
                <div style="display:flex; align-items:center; gap:10px; margin-top:5px;">
                    <span class="price">$${producto.precioPublico}</span>
                    ${badgeStock}
                </div>
            </div>
            <button onclick="event.stopPropagation(); abrirModalFoto('${producto.codigo}')" style="background:none; border:none; color:#aaa; font-size:20px; cursor:pointer;">
                <i class="ph ph-camera"></i>
            </button>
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
    const bajos = inventario.filter(p => p.cantidad <= 3).slice(0, 3); // Solo mostramos 3
    contenedor.innerHTML = bajos.map(p => crearTarjetaHTML(p, 'inventario')).join('');
}

// 5. FILTROS DE BÚSQUEDA
function filtrarInventario() {
    renderizarInventario(document.getElementById('search-inventario').value);
}
function filtrarVender() {
    renderizarVender(document.getElementById('search-vender').value);
}
function filtrarPrecios() {
    renderizarPrecios(document.getElementById('search-precios').value);
}

// 6. ESCÁNER Y VENTAS
function abrirEscaner() {
    document.getElementById('modal-escaner').classList.remove('hidden');
    document.getElementById('input-codigo').value = "";
    document.getElementById('input-codigo').focus();
}

function cerrarEscaner() {
    document.getElementById('modal-escaner').classList.add('hidden');
}

function procesarCodigoEscaneado() {
    const codigo = document.getElementById('input-codigo').value.trim();
    if (!codigo) return;
    
    const producto = inventario.find(p => p.codigo === codigo);
    
    if (producto) {
        alert(`Producto encontrado: ${producto.descripcion}\nPrecio: $${producto.precioPublico}`);
        // Aquí podrías agregarlo automáticamente al carrito si estás en la vista vender
        cerrarEscaner();
        cambiarVista('precios'); // O llevarlo a vender
    } else {
        alert("Producto no encontrado en el inventario.");
    }
}

function agregarAlCarrito(codigo) {
    const productoOriginal = inventario.find(p => p.codigo === codigo);
    if (!productoOriginal) return;

    // Verificar si ya está en el carrito
    const enCarrito = carrito.find(item => item.codigo === codigo);
    const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;

    if (productoOriginal.cantidad <= cantidadEnCarrito) {
        alert("No hay más stock disponible de este producto.");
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
    if (fileInput.files.length === 0) return alert("Selecciona una imagen");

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
        alert("Foto guardada correctamente.");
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
        alert("No hay más stock disponible.");
        return;
    } else {
        itemCarrito.cantidad = nuevaCantidad;
    }

    renderizarCarrito();
    actualizarCarritoUI();
}

function vaciarCarrito() {
    if(confirm("¿Seguro que deseas vaciar la venta?")) {
        carrito = [];
        renderizarCarrito();
        actualizarCarritoUI();
        cerrarResumenVenta();
    }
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
    if (carrito.length === 0) return alert("El carrito está vacío.");

    const metodo = document.querySelector('.pago-btn.active').getAttribute('data-metodo');
    const total = carrito.reduce((sum, i) => sum + (i.precioPublico * i.cantidad), 0);
    
    let pagoCon = total;
    let cambio = 0;

    // Validación extra si es efectivo
    if (metodo === 'Efectivo') {
        pagoCon = parseFloat(document.getElementById('input-pago-efectivo').value) || 0;
        if (pagoCon < total) {
            return alert("El pago en efectivo es insuficiente.");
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
    alert(mensaje);
}

function cobrarVenta() {
    if (carrito.length === 0) return alert("El carrito está vacío.");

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

    alert(`✅ Venta registrada con éxito.\nMétodo: ${metodo}\nTotal: $${total.toFixed(2)}`);
}

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', cargarInventario);