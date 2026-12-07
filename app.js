// ==========================================
// CONFIGURACIÓN DE TU TIENDA FMOTOS
// ==========================================
const WHATSAPP_NUMERO = "51934861656";
const FACEBOOK_USUARIO = "fmotos"; // Cambia por el usuario exacto de tu página de Facebook

// Pega aquí el enlace CSV de tu Google Sheets entre las comillas (déjalo vacío "" para usar los productos de ejemplo):
const GOOGLE_SHEETS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTL6ctLjfFBfmF9_H_xHropi7oA4Po6zW21PYl23Fv-ka3rjsSkXfptLutOX845qCmHEOf2mOhwxXLN/pub?output=csv";

const SVG_WHATSAPP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.453 3.484 1.328 5.016l-1.391 5.078 5.203-1.359c1.469.797 3.125 1.219 4.828 1.219 5.516 0 9.969-4.453 9.969-9.969 0-5.516-4.453-9.981-9.969-9.981zm5.813 14.125c-.25.703-1.438 1.344-1.984 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.313-4.984-4.344-5.141-4.547-.156-.203-1.234-1.641-1.234-3.125 0-1.484.781-2.219 1.063-2.516.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.391-.422.516-.141.141-.297.297-.125.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.453.297.141.469.125.641-.078.172-.203.734-.859.938-1.156.203-.297.391-.25.672-.156.281.094 1.766.828 2.063.984.297.156.5.234.578.359.078.125.078.734-.172 1.438z"/></svg>`;

const IMAGEN_RESPALDO = "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80";

// Productos base de ejemplo (se muestran si no hay CSV o si la hoja está vacía)
const PRODUCTOS_EJEMPLO = [
  {
    id: "1",
    modelo: "CFMOTO 250SR",
    marca: "CFMOTO",
    categoria: "Motos Lineales",
    precio: "15990",
    cilindrada_talla: "249 cc",
    especificaciones: "Motor monocilíndrico DOHC refrigerado por líquido | Potencia 29.2 HP | Frenos ABS doble canal | Pantalla TFT a color",
    imagen: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "2",
    modelo: "TVS Apache RTR 200 4V ABS",
    marca: "TVS",
    categoria: "Motos Lineales",
    precio: "10200",
    cilindrada_talla: "197.75 cc",
    especificaciones: "Modos Sport, Urban y Rain | Conectividad SmartXonnect | Frenos ABS | Suspensión delantera Showa",
    imagen: IMAGEN_RESPALDO
  },
  {
    id: "3",
    modelo: "Casco Integral LS2 Rapid II",
    marca: "LS2",
    categoria: "Cascos",
    precio: "320",
    cilindrada_talla: "Talla L",
    especificaciones: "Certificación ECE 22.06 | Visor anti-rayas | Interior desmontable y lavable",
    imagen: "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80"
  }
];

let productos = [...PRODUCTOS_EJEMPLO];
let categoriaActual = "Todos";

// Normaliza textos para evitar fallos por mayúsculas, espacios o tildes
function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Mapea variantes comunes de categoría a las categorías del catálogo
function mapearCategoria(rawCat) {
  const limpia = normalizarTexto(rawCat);
  if (!limpia) return "Motos Lineales";

  if (limpia.includes("moto") || limpia.includes("lineal") || limpia.includes("sport") || limpia.includes("apache")) {
    return "Motos Lineales";
  }
  if (limpia.includes("casco")) {
    return "Cascos";
  }
  if (limpia.includes("guante") || limpia.includes("indumentaria") || limpia.includes("chamarra") || limpia.includes("ropa") || limpia.includes("traje")) {
    return "Guantes e Indumentaria";
  }
  if (limpia.includes("baul") || limpia.includes("parrilla") || limpia.includes("top case")) {
    return "Baúles y Parrillas";
  }
  if (limpia.includes("llanta") || limpia.includes("repuesto") || limpia.includes("cadena") || limpia.includes("freno") || limpia.includes("aceite") || limpia.includes("bujia")) {
    return "Llantas y Repuestos";
  }
  if (limpia.includes("luz") || limpia.includes("luces") || limpia.includes("alarma") || limpia.includes("seguridad") || limpia.includes("led") || limpia.includes("gps")) {
    return "Seguridad y Luces";
  }

  return rawCat.trim();
}

document.addEventListener("DOMContentLoaded", async () => {
  configurarEventos();
  renderizarProductos(productos);

  if (GOOGLE_SHEETS_CSV_URL.trim() !== "") {
    await cargarDesdeSheets();
    renderizarProductos(productos);
  }
});

async function cargarDesdeSheets() {
  try {
    const separador = GOOGLE_SHEETS_CSV_URL.includes("?") ? "&" : "?";
    const urlSinCache = `${GOOGLE_SHEETS_CSV_URL}${separador}_t=${Date.now()}`;
    const respuesta = await fetch(urlSinCache);
    if (!respuesta.ok) return;

    const texto = await respuesta.text();
    const lineas = texto.split(/\r?\n/).filter(l => l.trim() !== "");
    if (lineas.length <= 1) return;

    const filas = lineas.slice(1);
    const nuevosProductos = [];

    filas.forEach((fila, idx) => {
      const cols = fila
        .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
        .map(c => c.replace(/^"|"$/g, "").trim());

      const modelo = cols[1] || "";
      if (!modelo) return;

      const precioLimpio = String(cols[4] || "0").replace(/[^0-9.]/g, "") || "0";

      nuevosProductos.push({
        id: cols[0] || String(idx + 1),
        modelo: modelo,
        marca: cols[2] || "TVS",
        categoria: mapearCategoria(cols[3]),
        precio: precioLimpio,
        cilindrada_talla: cols[5] || "",
        especificaciones: cols[6] || "",
        imagen: cols[7] || IMAGEN_RESPALDO
      });
    });

    if (nuevosProductos.length > 0) {
      productos = nuevosProductos;
    }
  } catch (error) {
    console.error("No se pudo leer Google Sheets, manteniendo catálogo activo:", error);
  }
}

function renderizarProductos(lista) {
  const grid = document.getElementById("productos-grid");
  const contador = document.getElementById("contador-productos");
  if (!grid || !contador) return;

  grid.innerHTML = "";
  contador.textContent = `${lista.length} producto(s)`;

  if (lista.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; padding: 34px; color: #d98290; font-weight: 800;">No hay productos en esta categoría todavía.</p>`;
    return;
  }

  lista.forEach(prod => {
    const mensajeWs = encodeURIComponent(
      `Hola FMOTOS, me interesa consultar por: *${prod.modelo}* (${prod.marca}) - Precio: S/ ${Number(prod.precio).toLocaleString("es-PE")}`
    );
    const linkWs = `https://wa.me/${WHATSAPP_NUMERO}?text=${mensajeWs}`;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-img-wrap" onclick="abrirModal('${prod.id}')">
        <span class="badge-marca">${prod.marca}</span>
        ${prod.cilindrada_talla ? `<span class="badge-cc">${prod.cilindrada_talla}</span>` : ""}
        <img src="${prod.imagen}" alt="${prod.modelo}" onerror="this.onerror=null;this.src='${IMAGEN_RESPALDO}';">
      </div>
      <div class="card-body">
        <span class="card-cat">${prod.categoria}</span>
        <h3 class="card-title" onclick="abrirModal('${prod.id}')">${prod.modelo}</h3>
        <div class="card-precio">S/ ${Number(prod.precio).toLocaleString("es-PE")}</div>
        <div class="card-actions">
          <button class="btn-specs" onclick="abrirModal('${prod.id}')">Ficha técnica</button>
          <a href="${linkWs}" target="_blank" class="btn-ws-card">
            ${SVG_WHATSAPP}
            <span>Consultar</span>
          </a>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  activarAnimacionTarjetas();
}

function activarAnimacionTarjetas() {
  const tarjetas = document.querySelectorAll(".card");
  if (!("IntersectionObserver" in window)) {
    tarjetas.forEach(t => t.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  tarjetas.forEach(t => observer.observe(t));
}

function abrirModal(id) {
  const prod = productos.find(p => String(p.id) === String(id));
  if (!prod) return;

  const imgModal = document.getElementById("modal-imagen");
  imgModal.src = prod.imagen || IMAGEN_RESPALDO;
  imgModal.onerror = () => {
    imgModal.onerror = null;
    imgModal.src = IMAGEN_RESPALDO;
  };

  document.getElementById("modal-marca").textContent = prod.marca;
  document.getElementById("modal-categoria").textContent = prod.categoria;
  document.getElementById("modal-modelo").textContent = prod.modelo;
  document.getElementById("modal-cilindrada").textContent = prod.cilindrada_talla
    ? `Cilindrada / Detalle: ${prod.cilindrada_talla}`
    : "";
  document.getElementById("modal-precio").textContent = `S/ ${Number(prod.precio).toLocaleString("es-PE")}`;

  const specsList = document.getElementById("modal-specs");
  specsList.innerHTML = "";
  String(prod.especificaciones || "").split("|").forEach(spec => {
    if (spec.trim()) {
      const li = document.createElement("li");
      li.textContent = spec.trim();
      specsList.appendChild(li);
    }
  });

  const textoConsulta = encodeURIComponent(
    `Hola FMOTOS, quiero consultar disponibilidad y detalles de: *${prod.modelo}* (S/ ${Number(prod.precio).toLocaleString("es-PE")})`
  );
  document.getElementById("btn-modal-ws").href = `https://wa.me/${WHATSAPP_NUMERO}?text=${textoConsulta}`;
  document.getElementById("btn-modal-fb").href = `https://m.me/${FACEBOOK_USUARIO}?text=${textoConsulta}`;

  document.getElementById("modal-producto").style.display = "flex";
}

function configurarEventos() {
  const cerrarModal = document.getElementById("cerrar-modal");
  const modalOverlay = document.getElementById("modal-producto");
  const buscador = document.getElementById("buscador");

  if (cerrarModal && modalOverlay) {
    cerrarModal.onclick = () => {
      modalOverlay.style.display = "none";
    };

    window.addEventListener("click", (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.style.display = "none";
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        modalOverlay.style.display = "none";
      }
    });
  }

  if (buscador) {
    buscador.addEventListener("input", filtrar);
  }

  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      categoriaActual = btn.dataset.cat;

      const tituloCat = document.getElementById("titulo-categoria");
      if (tituloCat) {
        tituloCat.textContent = categoriaActual === "Todos"
          ? "Mostrando: Todos los productos"
          : `Mostrando: ${categoriaActual}`;
      }
      filtrar();
    });
  });
}

function filtrar() {
  const buscador = document.getElementById("buscador");
  const texto = normalizarTexto(buscador ? buscador.value : "");

  const filtrados = productos.filter(p => {
    const catProducto = normalizarTexto(mapearCategoria(p.categoria));
    const catFiltro = normalizarTexto(categoriaActual);

    const coincideCat = catFiltro === "todos" || catProducto === catFiltro;
    const coincideTexto =
      !texto ||
      normalizarTexto(p.modelo).includes(texto) ||
      normalizarTexto(p.marca).includes(texto) ||
      normalizarTexto(p.categoria).includes(texto) ||
      normalizarTexto(p.especificaciones).includes(texto);

    return coincideCat && coincideTexto;
  });

  renderizarProductos(filtrados);
}
