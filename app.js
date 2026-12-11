// Base de datos simulada con lenguaje claro (sin etiquetas confusas) y estado en tiempo real
const PRODUCTS = [
    {
        id: 1,
        name: "Papa Amarilla Tumbay (1 kg)",
        desc: "Ideal para puré o causa. Cosecha fresca de hoy.",
        price: 4.50,
        category: "verduras",
        stall: "Puesto 12 - Don Mateo",
        distance: "A 40m de entrada principal",
        isOpen: true,
        isSeason: true,
        quickPrep: true
    },
    {
        id: 2,
        name: "Palta Forte Madura (1 kg)",
        desc: "Lista para comer hoy en la cena (3 a 4 unidades).",
        price: 8.00,
        category: "verduras",
        stall: "Puesto 05 - Frutas del Valle",
        distance: "A 20m de entrada principal",
        isOpen: true,
        isSeason: true,
        quickPrep: true
    },
    {
        id: 3,
        name: "Pechuga de Pollo Fresca (1 kg)",
        desc: "Sin piel ni hueso, fileteada al momento.",
        price: 14.50,
        category: "carnes",
        stall: "Puesto 22 - Avícola San José",
        distance: "A 80m - Pabellón B",
        isOpen: true,
        isSeason: false,
        quickPrep: true
    },
    {
        id: 4,
        name: "Queso Fresco Artesanal (500 g)",
        desc: "Bajo en sal, ideal para acompañar con choclo o pan.",
        price: 11.00,
        category: "abarrotes",
        stall: "Puesto 18 - Lácteos Cajamarca",
        distance: "A 60m - Pabellón A",
        isOpen: true,
        isSeason: false,
        quickPrep: true
    },
    {
        id: 5,
        name: "Tomate Italiano Seleccionado (1 kg)",
        desc: "Firme y jugoso para ensaladas o guisos.",
        price: 3.80,
        category: "verduras",
        stall: "Puesto 12 - Don Mateo",
        distance: "A 40m de entrada principal",
        isOpen: true,
        isSeason: true,
        quickPrep: true
    },
    {
        id: 6,
        name: "Trucha Fresca Eviscerada (1 kg)",
        desc: "Traída hoy de sierra central. Puesto cierra 6:30 PM.",
        price: 16.00,
        category: "carnes",
        stall: "Puesto 30 - Pescados del Sur",
        distance: "A 110m - Zona Húmeda",
        isOpen: false, // Demuestra estado cerrado en tiempo real
        isSeason: true,
        quickPrep: false
    }
];

let cart = [];

// Elementos del DOM
const productsGrid = document.getElementById("products-grid");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const filterOpenNow = document.getElementById("filter-open-now");
const filterSeason = document.getElementById("filter-season");
const cartCount = document.getElementById("cart-count");
const cartModal = document.getElementById("cart-modal");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const toastEl = document.getElementById("toast-notification");

// ==========================================================================
// 1. RENDERIZADO DE CATÁLOGO Y CLASIFICACIÓN MÚLTIPLE
// ==========================================================================
function renderProducts() {
    const query = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;
    const onlyOpen = filterOpenNow.checked;
    const onlySeason = filterSeason.checked;

    const filtered = PRODUCTS.filter(p => {
        const matchesQuery = p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
        const matchesCategory = category === "all" || p.category === category;
        const matchesOpen = !onlyOpen || p.isOpen;
        const matchesSeason = !onlySeason || p.isSeason;
        return matchesQuery && matchesCategory && matchesOpen && matchesSeason;
    });

    if (filtered.length === 0) {
        productsGrid.innerHTML = `<p>No encontramos productos con esos filtros. Prueba desmarcar alguna opción.</p>`;
        return;
    }

    productsGrid.innerHTML = filtered.map(product => {
        const inCart = cart.find(item => item.id === product.id);
        const btnText = inCart ? `✓ En tu lista (${inCart.qty})` : "+ Agregar";
        const btnClass = inCart ? "btn-accent btn-add added" : "btn-accent btn-add";

        return `
            <article class="product-card">
                <div>
                    <div class="product-tags">
                        <span class="tag ${product.isOpen ? 'tag-open' : 'tag-closed'}">
                            ${product.isOpen ? '● Puesto Abierto' : '● Cerrado'}
                        </span>
                        ${product.isSeason ? '<span class="tag tag-season">🌱 De Temporada</span>' : ''}
                    </div>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-desc">${product.desc}</p>
                    <p class="product-stall">🏪 ${product.stall}<br><small>${product.distance}</small></p>
                </div>
                <div class="product-footer">
                    <span class="price">S/ ${product.price.toFixed(2)}</span>
                    <button 
                        class="${btnClass}" 
                        onclick="addToCart(${product.id})"
                        ${!product.isOpen ? 'disabled title="Puesto cerrado actualmente"' : ''}>
                        ${product.isOpen ? btnText : 'No disponible'}
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

// ==========================================================================
// 2. PREVENCIÓN DE ERRORES Y ESTADO DEL SISTEMA (CARRITO)
// ==========================================================================
function addToCart(productId, qtyToAdd = 1) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product || !product.isOpen) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += qtyToAdd;
        showToast(`Actualizado: ${product.name} (Total: ${existing.qty})`);
    } else {
        cart.push({ ...product, qty: qtyToAdd });
        showToast(`✅ Añadido: ${product.name}`);
    }

    updateCartUI();
    renderProducts(); // Actualiza estado visual en la tarjeta para evitar duplicados accidentales
}

function changeQty(productId, delta) {
    const index = cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        const removedName = cart[index].name;
        cart.splice(index, 1);
        showToast(`🗑️ Quitaste ${removedName} de tu lista`);
    }
    updateCartUI();
    renderProducts();
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalCost = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    cartCount.textContent = totalItems;
    cartTotalEl.textContent = `S/ ${totalCost.toFixed(2)}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p>Tu lista está vacía. Agrega productos o pídele al Asistente IA que arme una por ti.</p>`;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item-row">
            <div>
                <strong>${item.name}</strong><br>
                <small>${item.stall} • S/ ${(item.price * item.qty).toFixed(2)}</small>
            </div>
            <div class="qty-controls">
                <button class="qty-btn" onclick="changeQty(${item.id}, -1)" aria-label="Disminuir cantidad">-</button>
                <strong>${item.qty}</strong>
                <button class="qty-btn" onclick="changeQty(${item.id}, 1)" aria-label="Aumentar cantidad">+</button>
            </div>
        </div>
    `).join("");
}

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toastEl.classList.add("hidden");
    }, 3000);
}

// ==========================================================================
// 3. ADAPTACIÓN A SITUACIÓN DEL USUARIO Y ACCESIBILIDAD
// ==========================================================================
document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
        document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");

        const profile = chip.dataset.profile;
        if (profile === "worker") {
            filterOpenNow.checked = true;
            document.body.classList.remove("easy-mode");
            showToast("⚡ Vista rápida: Mostrando solo puestos abiertos ahora");
        } else if (profile === "planner") {
            filterOpenNow.checked = false;
            document.getElementById("rules-panel").classList.remove("hidden");
            showToast("📋 Vista planificación: Normas y catálogo completo visibles");
        } else if (profile === "senior") {
            document.body.classList.add("easy-mode");
            document.getElementById("btn-easy-mode").setAttribute("aria-pressed", "true");
            showToast("👓 Modo Lectura Fácil activado: Letra grande y sin registro");
        } else {
            document.body.classList.remove("easy-mode");
            filterOpenNow.checked = true;
        }
        renderProducts();
    });
});

document.getElementById("btn-easy-mode").addEventListener("click", (e) => {
    const isPressed = e.target.getAttribute("aria-pressed") === "true";
    e.target.setAttribute("aria-pressed", String(!isPressed));
    document.body.classList.toggle("easy-mode");
});

document.getElementById("btn-toggle-rules").addEventListener("click", () => {
    document.getElementById("rules-panel").classList.toggle("hidden");
});

// ==========================================================================
// 4. HUMAN-AI INTERACTION (ASISTENTE VIRTUAL DE COMPRAS Y RECETAS)
// ==========================================================================
const aiChatBox = document.getElementById("ai-chat-box");
const aiForm = document.getElementById("ai-form");
const aiInput = document.getElementById("ai-input");

function appendAIMessage(text, sender = "bot") {
    const div = document.createElement("div");
    div.className = `ai-msg ${sender}`;
    div.innerHTML = text;
    aiChatBox.appendChild(div);
    aiChatBox.scrollTop = aiChatBox.scrollHeight;
}

function handleAIIntent(queryText) {
    const q = queryText.toLowerCase();

    // Intención 1: Recomendación de puestos cercanos abiertos
    if (q.includes("puesto") || q.includes("cercano") || q.includes("abierto")) {
        appendAIMessage(`
            📍 <strong>Puestos abiertos más cercanos a la entrada:</strong><br>
            1. <strong>Puesto 05 (Frutas del Valle):</strong> A 20m. Tiene Palta Forte de temporada.<br>
            2. <strong>Puesto 12 (Don Mateo):</strong> A 40m. Tiene Papa Amarilla y Tomate fresco.<br>
            <em>Todos aceptan Yape, Plin y efectivo.</em>
        `);
    } 
    // Intención 2: IA que recomienda recetas según presupuesto
    else if (q.includes("receta") || q.includes("presupuesto") || q.includes("20") || q.includes("25")) {
        appendAIMessage(`
            🍲 <strong>Sugerencia de Cena Saludable (Presupuesto aprox. S/ 22.80):</strong><br>
            <strong>"Ensalada tibia de pollo con palta y papas doradas"</strong><br>
            • 1kg Pechuga de pollo (S/ 14.50)<br>
            • 1kg Papa amarilla (S/ 4.50)<br>
            • 1kg Tomate italiano (S/ 3.80)<br>
            <button class="btn-accent" style="margin-top:8px; font-size:0.85em;" onclick="addRecipeBundle()">
                + Agregar estos 3 ingredientes a mi lista
            </button>
        `);
    } 
    // Intención 3: Asistente virtual para buscar productos o hacer pedidos
    else if (q.includes("agrega") || q.includes("pedido") || q.includes("cena") || q.includes("papa") || q.includes("palta")) {
        if (q.includes("palta")) {
            addToCart(2, 1);
            appendAIMessage("✅ Listo, agregué <strong>1 kg de Palta Forte (S/ 8.00)</strong> del Puesto 05 a tu lista.");
        } else {
            addToCart(1, 1);
            addToCart(4, 1);
            appendAIMessage("🛒 Armé una compra rápida para tu cena: <strong>1kg Papa Amarilla + 500g Queso Fresco (Total: S/ 15.50)</strong>. Ya están en tu lista.");
        }
    } 
    else {
        appendAIMessage("Puedo ayudarte con 3 cosas: <br>1️⃣ Escribe <em>'puestos cercanos'</em>.<br>2️⃣ Escribe <em>'receta con S/ 25'</em>.<br>3️⃣ Escribe <em>'agrega palta'</em> para armar tu pedido.");
    }
}

window.addRecipeBundle = function() {
    addToCart(3, 1);
    addToCart(1, 1);
    addToCart(5, 1);
    appendAIMessage("🎉 ¡Ingredientes de la receta agregados a tu lista!");
};

document.querySelectorAll(".ai-prompt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const text = btn.textContent;
        appendAIMessage(text, "user");
        setTimeout(() => handleAIIntent(text), 300);
    });
});

aiForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = aiInput.value.trim();
    if (!text) return;
    appendAIMessage(text, "user");
    aiInput.value = "";
    setTimeout(() => handleAIIntent(text), 300);
});

// ==========================================================================
// 5. EVENTOS DEL MODAL Y COMPARTIBILIDAD DINÁMICA
// ==========================================================================
document.getElementById("btn-open-cart").addEventListener("click", () => {
    updateCartUI();
    cartModal.classList.remove("hidden");
});

document.getElementById("btn-close-cart").addEventListener("click", () => {
    cartModal.classList.add("hidden");
});

document.getElementById("btn-share-whatsapp").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Agrega productos antes de compartir tu lista.");
        return;
    }
    const summary = cart.map(i => `• ${i.qty}x ${i.name} (S/ ${(i.price * i.qty).toFixed(2)})`).join("%0A");
    const url = `https://wa.me/?text=🛒%20*Mi%20Lista%20en%20Mercado%20Vivo%20(Precios%20actualizados%20hoy):*%0A${summary}`;
    window.open(url, "_blank");
});

document.getElementById("btn-confirm-order").addEventListener("click", () => {
    if (cart.length === 0) return;
    cartModal.classList.add("hidden");
    showToast("✅ ¡Reserva enviada! Recoge tus productos indicando tu código: #MV-204");
    cart = [];
    updateCartUI();
    renderProducts();
});

// Listeners de filtros
[searchInput, categoryFilter, filterOpenNow, filterSeason].forEach(el => {
    el.addEventListener("input", renderProducts);
    el.addEventListener("change", renderProducts);
});

// Inicialización
renderProducts();
updateCartUI();
