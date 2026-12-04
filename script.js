@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* ================= VARIABLES ================= */
:root {
    --bg-color: #f8f9fa;
    --white: #ffffff;
    --text-main: #1a1a1a;
    --text-muted: #8b8e94;
    --primary: #ff6b00;
    --primary-light: #fff0e6;
    --blue: #0056b3;
    --blue-light: #e6f0fa;
    --green: #28a745;
    --green-light: #e6f4ea;
    --red: #dc3545;
    --red-light: #fce8e6;
    --dark: #121826;
    --radius: 16px;
    --shadow: 0 4px 12px rgba(0,0,0,0.05);
}

/* ================= RESET ================= */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Inter', sans-serif;
    -webkit-tap-highlight-color: transparent;
}

html, body {
    height: 100%;
    background-color: var(--bg-color);
    color: var(--text-main);
    overflow: hidden; /* El scroll lo manejan los contenedores internos */
}

/* ================= CONTENEDOR PRINCIPAL ================= */
#app {
    max-width: 480px;
    margin: 0 auto;
    background: var(--bg-color);
    height: 100vh;
    height: 100dvh; /* Mejor en móviles */
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    box-shadow: 0 0 20px rgba(0,0,0,0.08); /* Sutil sombra en desktop */
}

/* ================= VISTAS ================= */
.view {
    display: none;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
    padding: 20px 20px 0 20px;
}
.view.active {
    display: flex;
    animation: fadeIn 0.3s;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

/* ================= HEADERS Y TEXTOS ================= */
.subtitle {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
    letter-spacing: 1px;
    margin-bottom: 4px;
}
h1 { font-size: 26px; margin-bottom: 20px; }
.header-flex { display: flex; justify-content: space-between; align-items: center; }

/* Todo lo que NO debe hacer scroll */
.view header,
.view .search-bar,
.view .scanner-btn,
.view .rapid-sale,
.view .section-title,
.view .helper-text {
    flex-shrink: 0;
}

/* ================= BOTONES Y BARRAS ================= */
.scanner-btn, .rapid-sale {
    background: var(--dark);
    color: var(--white);
    padding: 15px;
    border-radius: var(--radius);
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
    cursor: pointer;
    box-shadow: var(--shadow);
    transition: transform 0.2s;
}
.scanner-btn:active, .rapid-sale:active { transform: scale(0.98); }

.scanner-btn .icon-box, .rapid-sale .icon-box {
    background: var(--primary);
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 24px;
    flex-shrink: 0;
}
.scanner-btn h3, .rapid-sale h3 { font-size: 15px; margin-bottom: 2px; }
.scanner-btn p, .rapid-sale p { font-size: 12px; color: #aaa; }
.scanner-btn i.ph-caret-right { margin-left: auto; color: #aaa; }

.rapid-sale {
    background: var(--primary-light);
    color: var(--text-main);
}
.rapid-sale p { color: var(--text-muted); }

/* ================= GRID DE ESTADÍSTICAS ================= */
.stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
    margin-bottom: 25px;
    flex-shrink: 0;
}
.card {
    background: var(--white);
    padding: 15px;
    border-radius: var(--radius);
    box-shadow: var(--shadow);
}
.card i { font-size: 24px; margin-bottom: 10px; }
.card p { font-size: 12px; color: var(--text-muted); font-weight: 500; }
.card h2 { font-size: 22px; margin: 5px 0; }
.card small { font-size: 11px; color: var(--text-muted); }

.text-blue { color: var(--blue); background: var(--blue-light); padding: 5px; border-radius: 8px; }
.text-orange { color: var(--primary); background: var(--primary-light); padding: 5px; border-radius: 8px; }
.text-green { color: var(--green); background: var(--green-light); padding: 5px; border-radius: 8px; }
.text-red { color: var(--red); background: var(--red-light); padding: 5px; border-radius: 8px; }

.section-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}
.section-title span { color: var(--blue); font-size: 13px; font-weight: 600; }

/* ================= LISTAS SCROLLEABLES ================= */
.list-container,
.grid-container {
    flex: 1;
    overflow-y: auto;
    min-height: 0;
    padding-bottom: 150px; /* Espacio para barra flotante + nav */
    -webkit-overflow-scrolling: touch;
    /* Scrollbar sutil */
    scrollbar-width: thin;
    scrollbar-color: #ddd transparent;
}
.list-container::-webkit-scrollbar,
.grid-container::-webkit-scrollbar {
    width: 4px;
}
.list-container::-webkit-scrollbar-thumb,
.grid-container::-webkit-scrollbar-thumb {
    background: #ddd;
    border-radius: 4px;
}

.list-container { display: flex; flex-direction: column; gap: 12px; }
.grid-container { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; align-content: start; }

/* ================= TARJETAS DE PRODUCTO ================= */
.item-card {
    background: var(--white);
    border-radius: var(--radius);
    padding: 15px;
    display: flex;
    align-items: center;
    gap: 15px;
    box-shadow: var(--shadow);
    cursor: pointer;
    transition: transform 0.15s;
}
.item-card:active { transform: scale(0.98); }

.item-card .img-box {
    width: 50px;
    height: 50px;
    background: var(--primary-light);
    border-radius: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 24px;
    color: var(--primary);
    flex-shrink: 0;
    overflow: hidden;
}
.item-card .img-box img { width: 100%; height: 100%; object-fit: cover; }
.item-card .info { flex: 1; min-width: 0; }
.item-card h4 {
    font-size: 14px;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 180px;
}
.item-card p { font-size: 12px; color: var(--text-muted); margin-bottom: 4px; }
.item-card .price { font-weight: 700; font-size: 15px; }

.badge-stock {
    background: var(--red-light);
    color: var(--red);
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 10px;
}

/* Vista Vender (Grid) */
.grid-container .item-card {
    flex-direction: column;
    align-items: flex-start;
    position: relative;
}
.grid-container .item-card .img-box {
    width: 100%;
    height: 100px;
    font-size: 40px;
}
.grid-container .item-card h4 {
    white-space: normal;
    font-size: 13px;
    max-width: 100%;
    line-height: 1.3;
    margin-top: 10px;
}

/* ================= BARRAS DE BÚSQUEDA ================= */
.search-bar {
    background: var(--white);
    border-radius: 25px;
    padding: 10px 15px;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 15px;
    box-shadow: var(--shadow);
}
.search-bar input {
    border: none;
    outline: none;
    flex: 1;
    font-size: 14px;
    background: transparent;
    color: var(--text-main);
    min-width: 0;
}
.search-bar button {
    background: var(--dark);
    color: var(--white);
    border: none;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* ================= BOTONES ESPECIALES ================= */
.btn-xml {
    background: var(--dark);
    color: var(--white);
    border: none;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    font-weight: 600;
}

/* ================= NAVEGACIÓN INFERIOR ================= */
.bottom-nav {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 480px;
    background: var(--white);
    display: flex;
    justify-content: space-around;
    padding: 10px 0 max(10px, env(safe-area-inset-bottom));
    box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
    border-top: 1px solid #eee;
    z-index: 100;
}
.bottom-nav button {
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 11px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    transition: 0.2s;
    font-family: inherit;
    flex: 1;
}
.bottom-nav button i { font-size: 22px; }
.bottom-nav button.active { color: var(--primary); font-weight: 600; }

/* ================= MODALES BASE ================= */
.modal {
    position: fixed;
    top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 200;
}
.modal.hidden { display: none; }
.modal-content {
    background: var(--white);
    padding: 25px;
    border-radius: var(--radius);
    width: 90%;
    max-width: 350px;
}
.modal-content h2 { margin-bottom: 10px; }
.modal-content p { font-size: 14px; color: var(--text-muted); margin-bottom: 15px; }
.modal-content input[type="text"], .modal-content input[type="file"] {
    width: 100%;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    margin-bottom: 20px;
    font-family: inherit;
    font-size: 14px;
}
.modal-actions { display: flex; gap: 10px; }
.modal-actions button {
    flex: 1;
    padding: 12px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    font-family: inherit;
}
.btn-cancel { background: #eee; color: var(--text-main); }
.btn-primary { background: var(--dark); color: var(--white); }

/* ================= BARRA FLOTANTE VENTA ================= */
.barra-venta {
    position: fixed;
    bottom: 75px;
    left: 50%;
    transform: translateX(-50%);
    width: 90%;
    max-width: 440px;
    background: var(--dark);
    color: var(--white);
    padding: 12px 18px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 8px 20px rgba(0,0,0,0.3);
    cursor: pointer;
    z-index: 90;
    font-weight: 600;
    animation: slideUp 0.3s ease;
}
.barra-venta.hidden { display: none; }
.barra-icon {
    background: var(--primary);
    padding: 4px 10px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
}
@keyframes slideUp {
    from { opacity: 0; transform: translate(-50%, 20px); }
    to { opacity: 1; transform: translate(-50%, 0); }
}

/* ================= MODAL RESUMEN DE VENTA ================= */
#modal-resumen {
    align-items: flex-end;
    padding: 0;
}
.modal-resumen {
    width: 100% !important;
    max-width: 480px !important;
    height: 90vh;
    max-height: 800px;
    display: flex;
    flex-direction: column;
    padding: 20px !important;
    border-radius: 24px 24px 0 0 !important;
    animation: slideBottom 0.3s ease;
}
@keyframes slideBottom {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
}

.resumen-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    flex-shrink: 0;
}
.resumen-title { text-align: center; }
.resumen-title h2 { font-size: 17px; margin: 0; }
.resumen-title p { font-size: 12px; color: var(--text-muted); margin: 0; }
.btn-back, .btn-trash {
    background: var(--bg-color);
    border: none;
    width: 40px; height: 40px;
    border-radius: 12px;
    display: flex; justify-content: center; align-items: center;
    font-size: 20px;
    cursor: pointer;
    color: var(--text-main);
    flex-shrink: 0;
}
.btn-trash { color: var(--red); background: var(--red-light); }

.lista-carrito {
    flex: 1;
    overflow-y: auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-bottom: 20px;
}
.lista-carrito::-webkit-scrollbar { width: 4px; }
.lista-carrito::-webkit-scrollbar-thumb { background: #ddd; border-radius: 4px; }

.carrito-item {
    display: flex;
    align-items: center;
    gap: 15px;
    border: 1px solid #f0f0f0;
    padding: 12px;
    border-radius: 16px;
    flex-shrink: 0;
}
.carrito-item .img-box {
    width: 45px; height: 45px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 10px;
    display: flex; justify-content: center; align-items: center;
    font-size: 22px;
    flex-shrink: 0;
    overflow: hidden;
}
.carrito-item .img-box img { width:100%; height:100%; object-fit:cover; }
.carrito-item .info { flex: 1; min-width: 0; }
.carrito-item h4 { font-size: 13px; margin-bottom: 4px; line-height: 1.3; }
.carrito-item .price { font-weight: 700; font-size: 14px; }

.cantidad-control {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--bg-color);
    padding: 5px 10px;
    border-radius: 20px;
    margin-top: 8px;
    width: fit-content;
}
.cantidad-control button {
    background: var(--white);
    border: none;
    width: 24px; height: 24px;
    border-radius: 50%;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    display: flex; justify-content: center; align-items: center;
    color: var(--text-main);
    font-family: inherit;
}
.cantidad-control span { font-size: 14px; font-weight: 600; width: 15px; text-align: center;}

/* ================= MÉTODOS DE PAGO ================= */
.metodo-pago {
    flex-shrink: 0;
    padding-top: 15px;
    border-top: 1px solid #eee;
}
.metodo-pago p { font-size: 13px; color: var(--text-muted); margin-bottom: 10px; }
.pago-botones { display: flex; gap: 10px; }
.pago-btn {
    flex: 1;
    padding: 12px;
    border: 1px solid #ddd;
    background: var(--white);
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-muted);
    font-family: inherit;
    transition: 0.2s;
}
.pago-btn.active {
    background: var(--primary-light);
    color: var(--primary);
    border-color: var(--primary);
}

/* ================= PANEL EFECTIVO ================= */
.panel-efectivo {
    background: var(--bg-color);
    border-radius: 12px;
    padding: 15px;
    margin-top: 15px;
    border: 1px solid #eee;
    flex-shrink: 0;
}
.panel-efectivo.hidden { display: none; }

.efectivo-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}
.efectivo-row label {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-main);
}
.input-money {
    display: flex;
    align-items: center;
    background: var(--white);
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 6px 12px;
    gap: 5px;
    width: 140px;
    transition: 0.2s;
}
.input-money:focus-within {
    border-color: var(--primary);
    box-shadow: 0 0 0 2px var(--primary-light);
}
.input-money span { font-weight: 700; color: var(--text-muted); }
.input-money input {
    border: none;
    outline: none;
    width: 100%;
    font-size: 15px;
    font-weight: 600;
    text-align: right;
    background: transparent;
    color: var(--text-main);
    font-family: inherit;
}
.input-money input::-webkit-outer-spin-button,
.input-money input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}
.input-money input[type=number] { -moz-appearance: textfield; }

.cambio-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px dashed #ccc;
    padding-top: 12px;
    font-size: 15px;
    font-weight: 600;
}
.cambio-row span:first-child { color: var(--text-muted); }
#texto-cambio { font-size: 18px; font-weight: 700; color: var(--green); }
#texto-cambio.error { color: var(--red); }

/* ================= TOTAL Y COBRAR ================= */
.total-row {
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 20px 0;
    font-size: 20px;
    font-weight: 700;
}
.btn-cobrar {
    background: var(--primary);
    color: var(--white);
    border: none;
    padding: 16px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    width: 100%;
    flex-shrink: 0;
    font-family: inherit;
    transition: 0.2s;
}
.btn-cobrar:active { transform: scale(0.98); }
.btn-cobrar:disabled {
    background: #ccc;
    cursor: not-allowed;
    opacity: 0.7;
    transform: none;
}

/* ================= MODAL DETALLE PRODUCTO ================= */
#modal-detalle,
#modal-nuevo {
    align-items: flex-end;
    padding: 0;
}
.modal-detalle {
    width: 100% !important;
    max-width: 480px !important;
    height: 90vh;
    max-height: 800px;
    display: flex;
    flex-direction: column;
    padding: 20px !important;
    border-radius: 24px 24px 0 0 !important;
    animation: slideBottom 0.3s ease;
    background: var(--white);
}

.detalle-scroll {
    flex: 1;
    overflow-y: auto;
    min-height: 0;
    padding-right: 4px;
    margin-bottom: 10px;
}
.detalle-scroll::-webkit-scrollbar { width: 4px; }
.detalle-scroll::-webkit-scrollbar-thumb { background: #ddd; border-radius: 4px; }

/* Foto */
.detalle-foto-wrapper { margin-bottom: 20px; }
.detalle-foto-box {
    width: 100%;
    height: 160px;
    background: var(--primary-light);
    border: 2px dashed #ffd3b3;
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    color: var(--primary);
    overflow: hidden;
    position: relative;
}
.detalle-foto-box i { font-size: 32px; }
.detalle-foto-box span { font-size: 12px; font-weight: 600; }
.detalle-foto-box img {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    object-fit: cover;
}

/* Campos */
.detalle-campos { display: flex; flex-direction: column; gap: 14px; }
.campo-grupo { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.campo-grupo label {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}
.campo-grupo input,
.campo-grupo select {
    padding: 12px;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    font-size: 14px;
    font-family: inherit;
    color: var(--text-main);
    background: var(--white);
    outline: none;
    transition: 0.2s;
    width: 100%;
}
.campo-grupo input:focus,
.campo-grupo select:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 2px var(--primary-light);
}
.campo-row { display: flex; gap: 12px; }

/* Botones del footer */
.detalle-actions {
    flex-shrink: 0;
    display: flex;
    gap: 10px;
    padding-top: 15px;
    border-top: 1px solid #eee;
}
.detalle-actions button {
    flex: 1;
    padding: 14px;
    border: none;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    font-family: inherit;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
}
.detalle-actions .btn-cancel { background: #eee; color: var(--text-main); }
.detalle-actions .btn-primary { background: var(--primary); color: var(--white); }

/* ================= SISTEMA DE TOASTS ================= */
#toast-container {
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 90%;
    max-width: 400px;
    pointer-events: none;
}

.toast {
    background: var(--white);
    color: var(--text-main);
    padding: 14px 18px;
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14px;
    font-weight: 500;
    pointer-events: auto;
    animation: toastIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    border-left: 5px solid;
    position: relative;
    overflow: hidden;
}

.toast.removing {
    animation: toastOut 0.3s ease forwards;
}

@keyframes toastIn {
    from { opacity: 0; transform: translateY(-20px) scale(0.95); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes toastOut {
    from { opacity: 1; transform: translateY(0) scale(1); }
    to { opacity: 0; transform: translateY(-20px) scale(0.95); }
}

.toast i { font-size: 22px; flex-shrink: 0; }

.toast.success { border-left-color: var(--green); }
.toast.success i { color: var(--green); }

.toast.error { border-left-color: var(--red); }
.toast.error i { color: var(--red); }

.toast.info { border-left-color: var(--blue); }
.toast.info i { color: var(--blue); }

.toast.warning { border-left-color: #f59e0b; }
.toast.warning i { color: #f59e0b; }

.toast-message { flex: 1; line-height: 1.35; }

/* Barra de progreso interna */
.toast::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0;
    height: 3px;
    width: 100%;
    background: currentColor;
    opacity: 0.3;
    transform-origin: left;
    animation: toastProgress linear forwards;
}
.toast.success::after { animation-duration: 3s; background: var(--green); }
.toast.error::after { animation-duration: 4s; background: var(--red); }
.toast.info::after { animation-duration: 3s; background: var(--blue); }
.toast.warning::after { animation-duration: 3.5s; background: #f59e0b; }

@keyframes toastProgress {
    from { transform: scaleX(1); }
    to { transform: scaleX(0); }
}

/* Botón nuevo producto */
.btn-nuevo {
    background: var(--primary);
    color: var(--white);
    border: none;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 20px;
    cursor: pointer;
    transition: transform 0.15s;
}
.btn-nuevo:active { transform: scale(0.92); }

/* Input con botón integrado (generar código) */
.input-con-boton {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
}
.input-con-boton input {
    flex: 1;
    padding: 12px;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    font-size: 14px;
    font-family: inherit;
    color: var(--text-main);
    background: var(--white);
    outline: none;
    transition: 0.2s;
    min-width: 0;
    margin-bottom: 0px !important;
}
.input-con-boton input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 2px var(--primary-light);
}
.btn-generar {
    background: var(--primary);
    color: var(--white);
    border: none;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 20px;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 0.15s, background 0.2s;
}
.btn-generar:active {
    transform: scale(0.92);
}
.btn-generar:hover {
    background: #e65f00;
}
