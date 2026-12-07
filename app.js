// ==========================================
// CONFIGURACIÓN DE TU TIENDA FMOTOS
// ==========================================
const WHATSAPP_NUMERO = "51934861656";
const FACEBOOK_USUARIO = "fmotos"; // Cambia por el usuario exacto de tu página de Facebook

// Pega aquí el enlace CSV de tu Google Sheets entre las comillas:
const GOOGLE_SHEETS_CSV_URL = "";

const SVG_WHATSAPP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.453 3.484 1.328 5.016l-1.391 5.078 5.203-1.359c1.469.797 3.125 1.219 4.828 1.219 5.516 0 9.969-4.453 9.969-9.969 0-5.516-4.453-9.981-9.969-9.981zm5.813 14.125c-.25.703-1.438 1.344-1.984 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.313-4.984-4.344-5.141-4.547-.156-.203-1.234-1.641-1.234-3.125 0-1.484.781-2.219 1.063-2.516.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.391-.422.516-.141.141-.297.297-.125.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.453.297.141.469.125.641-.078.172-.203.734-.859.938-1.156.203-.297.391-.25.672-.156.281.094 1.766.828 2.063.984.297.156.5.234.578.359.078.125.078.734-.172 1.438z"/></svg>`;

// Productos de ejemplo por si aún no pegas el enlace de Google Sheets
let productos = [
  {
    id: "1",
    modelo: "CFMOTO 250SR",
    marca: "CFMOTO",
    categoria: "Motos Lineales",
    precio: "15990",
    cilindrada_talla: "249 cc",
    especificaciones: "Motor monocilíndrico DOHC refrigerado por líquido | Potencia 29.2 HP | Frenos ABS doble canal | Pantalla TFT a color | Modos Sport y Eco",
    imagen: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "2",
    modelo: "TVS Apache RTR 200 4V ABS",
    marca: "TVS",
    categoria: "Motos Lineales",
    precio: "10200",
    cilindrada_talla: "197.75 cc",
    especificaciones: "Modos de manejo Sport, Urban y Rain | Conectividad SmartXonnect | Frenos ABS | Suspensión delantera Showa | Faros LED con DRL",
    imagen: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "3",
    modelo: "Casco Integral LS2 Rapid II",
    marca: "LS2",
    categoria: "Cascos",
    precio: "320",
    cilindrada_talla: "Talla L",
    especificaciones: "Certificación ECE 22.06 | Visor anti-rayas preparado para Pinlock | Interior desmontable y lavable",
    imagen: "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80"
  }
];

let categoriaActual = "Todos";

document.addEventListener("DOMContentLoaded", async () => {
  if (GOOGLE_SHEETS_CSV_URL.trim() !== "") {
    await cargarDesdeSheets();
  }
  renderizarProductos(productos);
  configurarEventos();
});

async function cargarDesdeSheets() {
  try {
    const respuesta = await fetch(GOOGLE_SHEETS_CSV_URL);
    const texto = await respuesta.text();
    const filas = texto.split("\n").slice(1);
    const nuevosProductos = [];

    filas.forEach(fila => {
      if (!fila.trim()) return;
      const cols = fila
        .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
        .map(c => c.replace(/^"|"$/g, "").trim());

      if (cols.length >= 5 && cols[1]) {
        nuevosProductos.push({
          id: cols[0] || String(nuevosProductos.length + 1),
          modelo: cols[1],
          marca: cols[2] || "TVS",
          categoria: cols[3] || "Motos Lineales",
          precio: cols[4] || "0",
          cilindrada_talla: cols[5] || "",
          especificaciones: cols[6] || "",
          imagen: cols[7] || "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"
        });
      }
    });

    if (nuevosProductos.length > 0) {
      productos = nuevosProductos;
    }
  } catch (error) {
    console.error("Error cargando Google Sheets:", error);
  }
}

function renderizarProductos(lista) {
  const grid = document.getElementById("productos-grid");
  const contador = document.getElementById("contador-productos");
  grid.innerHTML = "";
  contador.textContent = `${lista.length} producto(s)`;

  if (lista.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; padding: 30px; color: #475569; font-weight: 700;">No se encontraron productos con ese filtro.</p>`;
    return;
  }

  lista.forEach(prod => {
    const mensajeWs = encodeURIComponent(
      `Hola FMOTOS, me interesa consultar por el modelo: *${prod.modelo}* (${prod.marca}) - Precio publicado: S/ ${prod.precio}`
    );
    const linkWs = `https://wa.me/${WHATSAPP_NUMERO}?text=${mensajeWs}`;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-img-wrap" onclick="abrirModal('${prod.id}')">
        <span class="badge-marca">${prod.marca}</span>
        ${prod.cilindrada_talla ? `<span class="badge-cc">${prod.cilindrada_talla}</span>` : ""}
        <img src="${prod.imagen}" alt="${prod.modelo}" onerror="this.src='https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'">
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
  }, { threshold: 0.1 });

  tarjetas.forEach(t => observer.observe(t));
}

function abrirModal(id) {
  const prod = productos.find(p => String(p.id) === String(id));
  if (!prod) return;

  const imgModal = document.getElementById("modal-imagen");
  imgModal.src = prod.imagen;
  imgModal.onerror = () => {
    imgModal.src = "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80";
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
  prod.especificaciones.split("|").forEach(spec => {
    if (spec.trim()) {
      const li = document.createElement("li");
      li.textContent = spec.trim();
      specsList.appendChild(li);
    }
  });

  const textoConsulta = encodeURIComponent(
    `Hola FMOTOS, quiero consultar disponibilidad y detalles de: *${prod.modelo}* (S/ ${prod.precio})`
  );
  document.getElementById("btn-modal-ws").href = `https://wa.me/${WHATSAPP_NUMERO}?text=${textoConsulta}`;
  document.getElementById("btn-modal-fb").href = `https://m.me/${FACEBOOK_USUARIO}?text=${textoConsulta}`;

  document.getElementById("modal-producto").style.display = "flex";
}

function configurarEventos() {
  document.getElementById("cerrar-modal").onclick = () => {
    document.getElementById("modal-producto").style.display = "none";
  };

  window.onclick = (e) => {
    if (e.target.id === "modal-producto") {
      document.getElementById("modal-producto").style.display = "none";
    }
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.getElementById("modal-producto").style.display = "none";
    }
  });

  document.getElementById("buscador").addEventListener("input", filtrar);

  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      categoriaActual = btn.dataset.cat;
      document.getElementById("titulo-categoria").textContent =
        categoriaActual === "Todos" ? "Mostrando: Todos los productos" : `Mostrando: ${categoriaActual}`;
      filtrar();
    });
  });
}

function filtrar() {
  const texto = document.getElementById("buscador").value.toLowerCase();
  const filtrados = productos.filter(p => {
    const coincideCat =
      categoriaActual === "Todos" || p.categoria.toLowerCase() === categoriaActual.toLowerCase();
    const coincideTexto =
      p.modelo.toLowerCase().includes(texto) ||
      p.marca.toLowerCase().includes(texto) ||
      p.especificaciones.toLowerCase().includes(texto);
    return coincideCat && coincideTexto;
  });
  renderizarProductos(filtrados);
}
  renderizarProductos(filtrados);
}
