// ==========================================
// CONFIGURACIÓN DE TU TIENDA FMOTOS
// ==========================================
const WHATSAPP_NUMERO = "51934861656";
const FACEBOOK_USUARIO = "fmotos"; // Cambia esto por el usuario de tu página de Facebook

// Pega aquí el enlace CSV de tu Google Sheets cuando lo tengas (entre las comillas)
const GOOGLE_SHEETS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTL6ctLjfFBfmF9_H_xHropi7oA4Po6zW21PYl23Fv-ka3rjsSkXfptLutOX845qCmHEOf2mOhwxXLN/pub?output=csv"; 

// Productos de ejemplo (se mostrarán mientras no pongas tu enlace de Google Sheets)
let productos = [
  {
    id: "1",
    modelo: "Honda CB 190R 2.0",
    marca: "Honda",
    categoria: "Motos Lineales",
    precio: "10500",
    cilindrada_talla: "184 cc",
    especificaciones: "Motor 4 tiempos OHC | Inyección electrónica PGM-FI | Frenos ABS delantero | Tablero digital | Tanque 12L",
    imagen: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "2",
    modelo: "Casco Integral LS2 Rapid II",
    marca: "LS2",
    categoria: "Cascos",
    precio: "320",
    cilindrada_talla: "Talla L",
    especificaciones: "Certificación ECE 22.06 | Visor anti-rayas preparado para Pinlock | Interior desmontable y lavable",
    imagen: "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=600&q=80"
  }
];

let categoriaActual = "Todos";

// Iniciar aplicación
document.addEventListener("DOMContentLoaded", async () => {
  if (GOOGLE_SHEETS_CSV_URL !== "https://docs.google.com/spreadsheets/d/e/2PACX-1vTL6ctLjfFBfmF9_H_xHropi7oA4Po6zW21PYl23Fv-ka3rjsSkXfptLutOX845qCmHEOf2mOhwxXLN/pub?output=csv") {
    await cargarDesdeSheets();
  }
  renderizarProductos(productos);
  configurarEventos();
});

// Leer datos desde Google Sheets
async function cargarDesdeSheets() {
  try {
    const respuesta = await fetch(GOOGLE_SHEETS_CSV_URL);
    const texto = await respuesta.text();
    const filas = texto.split("\n").slice(1); // Ignorar encabezados
    const nuevosProductos = [];

    filas.forEach(fila => {
      if (!fila.trim()) return;
      const cols = fila.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
      if (cols.length >= 5) {
        nuevosProductos.push({
          id: cols[0],
          modelo: cols[1],
          marca: cols[2],
          categoria: cols[3],
          precio: cols[4],
          cilindrada_talla: cols[5] || "",
          especificaciones: cols[6] || "",
          imagen: cols[7] || "https://via.placeholder.com/400x300?text=FMOTOS"
        });
      }
    });

    if (nuevosProductos.length > 0) productos = nuevosProductos;
  } catch (error) {
    console.error("Error cargando Google Sheets:", error);
  }
}

// Dibujar tarjetas en pantalla
function renderizarProductos(lista) {
  const grid = document.getElementById("productos-grid");
  const contador = document.getElementById("contador-productos");
  grid.innerHTML = "";
  contador.textContent = `${lista.length} producto(s)`;

  lista.forEach(prod => {
    const mensajeWs = encodeURIComponent(`Hola FMOTOS, me interesa consultar por el modelo: *${prod.modelo}* (${prod.marca}) - Precio publicado: S/ ${prod.precio}`);
    const linkWs = `https://wa.me/${WHATSAPP_NUMERO}?text=${mensajeWs}`;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-img-wrap" onclick="abrirModal('${prod.id}')">
        <span class="badge-top">${prod.marca}</span>
        ${prod.cilindrada_talla ? `<span class="badge-spec">${prod.cilindrada_talla}</span>` : ""}
        <img src="${prod.imagen}" alt="${prod.modelo}">
      </div>
      <div class="card-body">
        <span class="card-cat">${prod.categoria}</span>
        <h3 class="card-title" onclick="abrirModal('${prod.id}')">${prod.modelo}</h3>
        <div class="card-precio">S/ ${Number(prod.precio).toLocaleString('es-PE')}</div>
        <div class="card-actions">
          <button class="btn-ver" onclick="abrirModal('${prod.id}')">
            <i class="fa-solid fa-list-check"></i> Ver especificaciones
          </button>
          <a href="${linkWs}" target="_blank" class="btn-ws-card">
            <i class="fa-brands fa-whatsapp"></i> Consultar ahora
          </a>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Abrir ficha técnica
function abrirModal(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;

  document.getElementById("modal-imagen").src = prod.imagen;
  document.getElementById("modal-marca").textContent = prod.marca;
  document.getElementById("modal-categoria").textContent = prod.categoria;
  document.getElementById("modal-modelo").textContent = prod.modelo;
  document.getElementById("modal-cilindrada").textContent = prod.cilindrada_talla ? `Detalle: ${prod.cilindrada_talla}` : "";
  document.getElementById("modal-precio").textContent = `S/ ${Number(prod.precio).toLocaleString('es-PE')}`;

  // Convertir especificaciones separadas por "|" en viñetas
  const specsList = document.getElementById("modal-specs");
  specsList.innerHTML = "";
  prod.especificaciones.split("|").forEach(spec => {
    if (spec.trim()) {
      const li = document.createElement("li");
      li.textContent = spec.trim();
      specsList.appendChild(li);
    }
  });

  // Enlaces directos con el nombre del modelo
  const textoConsulta = encodeURIComponent(`Hola FMOTOS, quiero consultar disponibilidad y detalles de: *${prod.modelo}* (S/ ${prod.precio})`);
  document.getElementById("btn-modal-ws").href = `https://wa.me/${WHATSAPP_NUMERO}?text=${textoConsulta}`;
  document.getElementById("btn-modal-fb").href = `https://m.me/${FACEBOOK_USUARIO}?text=${textoConsulta}`;

  document.getElementById("modal-producto").style.display = "flex";
}

// Buscador y filtros por categoría
function configurarEventos() {
  document.getElementById("cerrar-modal").onclick = () => {
    document.getElementById("modal-producto").style.display = "none";
  };

  window.onclick = (e) => {
    if (e.target.id === "modal-producto") {
      document.getElementById("modal-producto").style.display = "none";
    }
  };

  document.getElementById("buscador").addEventListener("input", filtrar);

  document.querySelectorAll(".cat-item").forEach(item => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".cat-item").forEach(c => c.classList.remove("active"));
      item.classList.add("active");
      categoriaActual = item.dataset.cat;
      document.getElementById("titulo-categoria").textContent = categoriaActual === "Todos" ? "Todos los productos" : categoriaActual;
      filtrar();
    });
  });
}

function filtrar() {
  const texto = document.getElementById("buscador").value.toLowerCase();
  const filtrados = productos.filter(p => {
    const coincideCat = categoriaActual === "Todos" || p.categoria.toLowerCase() === categoriaActual.toLowerCase();
    const coincideTexto = p.modelo.toLowerCase().includes(texto) || 
                          p.marca.toLowerCase().includes(texto) || 
                          p.especificaciones.toLowerCase().includes(texto);
    return coincideCat && coincideTexto;
  });
  renderizarProductos(filtrados);
}
