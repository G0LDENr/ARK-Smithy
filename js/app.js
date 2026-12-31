// ===== Splash screen (solo una vez por sesión) =====
const splash = document.getElementById('splash');

if (sessionStorage.getItem('splashShown') === 'true') {
  splash.remove();
} else {
  // Primera vez → quitar hidden para que se vea
  splash.classList.remove('hidden');
  window.addEventListener('load', () => {
    setTimeout(() => {
      splash.classList.add('hide');
      setTimeout(() => splash.remove(), 600);
      sessionStorage.setItem('splashShown', 'true');
    }, 3000);
  });
}

// ===== Elementos =====
const sidebar   = document.getElementById('sidebar');
const overlay   = document.getElementById('overlay');
const content   = document.getElementById('content');
const openBtn   = document.getElementById('openSidebar');
const closeBtn  = document.getElementById('closeSidebar');
const header    = document.querySelector('.header');
const bottomNav = document.querySelector('.bottom-nav');

// ===== Sidebar =====
function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('active');
  header.style.filter = 'blur(6px)';
  content.style.filter = 'blur(6px)';
  bottomNav.style.filter = 'blur(6px)';
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('active');
  header.style.filter = '';
  content.style.filter = '';
  bottomNav.style.filter = '';
}

openBtn.addEventListener('click', openSidebar);
closeBtn.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

// ===== Cargar vistas =====
async function loadView(view) {
  try {
    const res = await fetch(`views/${view}.html`);
    if (!res.ok) throw new Error('Vista no encontrada');
    content.innerHTML = await res.text();
  } catch (err) {
    content.innerHTML = `
      <div class="construction">
        <i data-lucide="alert-triangle"></i>
        <h2>Error</h2>
        <p>No se pudo cargar la vista "${view}".</p>
      </div>`;
  }
  lucide.createIcons();

  if (view === 'estructuras') initEstructuras();
}

// ===== Navegación inferior =====
const bottomItems = document.querySelectorAll('.bottom-item');
bottomItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    bottomItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    const view = item.dataset.view;
    history.pushState({ view }, '', `#${view}`);
    loadView(view);
  });
});

// ===== Navegación sidebar =====
const sidebarItems = document.querySelectorAll('.sidebar-item');
sidebarItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const view = item.dataset.view;
    closeSidebar();
    bottomItems.forEach(i => i.classList.remove('active'));
    history.pushState({ view }, '', `#${view}`);
    loadView(view);
  });
});

// ===== Manejo de ruta inicial =====
function handleRoute() {
  const hash = location.hash.replace('#', '') || 'estructuras';
  loadView(hash);
  bottomItems.forEach(i => {
    i.classList.toggle('active', i.dataset.view === hash);
  });
}

window.addEventListener('popstate', handleRoute);

// ===== Inicialización =====
handleRoute();
lucide.createIcons();

// ===== Lógica de vista Estructuras =====
function initEstructuras() {
  const searchInput    = document.getElementById('searchInput');
  const sortBtn        = document.getElementById('sortBtn');
  const tiersContainer = document.getElementById('tiersContainer');
  const cardsContainer = document.getElementById('cardsContainer');
  const modalOverlay   = document.getElementById('modalOverlay');
  const modalImg       = document.getElementById('modalImg');
  const modalNombre    = document.getElementById('modalNombre');
  const modalTier      = document.getElementById('modalTier');
  const modalRecursos  = document.getElementById('modalRecursos');
  const modalTip       = document.getElementById('modalTip');
  const closeModal     = document.getElementById('closeModal');
  const favBtn         = document.getElementById('favBtn');

  let estado = {
    busqueda: '',
    tier: 'Todos',
    orden: 'asc',
    favoritoActual: null
  };

  const tiers = ['Todos', ...new Set(ESTRUCTURAS.map(e => e.tier))];

  function renderTiers() {
    tiersContainer.innerHTML = tiers.map(t => `
      <button class="tier-chip ${t === estado.tier ? 'active' : ''}" data-tier="${t}">
        ${t}
      </button>
    `).join('');

    tiersContainer.querySelectorAll('.tier-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        estado.tier = chip.dataset.tier;
        renderTiers();
        renderCards();
      });
    });
  }

  function renderCards() {
    let lista = [...ESTRUCTURAS];

    if (estado.tier !== 'Todos') {
      lista = lista.filter(e => e.tier === estado.tier);
    }

    if (estado.busqueda.trim()) {
      const q = estado.busqueda.toLowerCase().trim();
      lista = lista.filter(e => e.nombre.toLowerCase().includes(q));
    }

    lista.sort((a, b) => {
      const cmp = a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
      return estado.orden === 'asc' ? cmp : -cmp;
    });

    if (!lista.length) {
      cardsContainer.innerHTML = `<div class="cards-empty">No se encontraron estructuras.</div>`;
      return;
    }

    cardsContainer.innerHTML = lista.map(e => `
      <div class="card" data-id="${e.id}">
        <img src="${e.imagen}" alt="${e.nombre}" class="card-img">
        <div class="card-info">
          <div class="card-nombre">${e.nombre}</div>
          <div class="card-tier">${e.tier}</div>
        </div>
        <div class="card-arrow"><i data-lucide="chevron-right"></i></div>
      </div>
    `).join('');

    lucide.createIcons();

    cardsContainer.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', () => abrirModal(card.dataset.id));
    });
  }

  function abrirModal(id) {
    const estructura = ESTRUCTURAS.find(e => e.id === id);
    if (!estructura) return;

    modalImg.src = estructura.imagen;
    modalImg.alt = estructura.nombre;
    modalNombre.textContent = estructura.nombre;
    modalTier.textContent = estructura.tier;
    modalTip.textContent = estructura.tip;

    const recursosHTML = Object.entries(estructura.recursos).map(([key, cant]) => {
      const rec = RECURSOS[key] || { nombre: key, imagen: '' };
      return `
        <div class="recurso-item">
          <img src="${rec.imagen}" alt="${rec.nombre}">
          <span class="recurso-nombre">${rec.nombre}</span>
          <span class="recurso-cantidad">${cant}</span>
        </div>
      `;
    }).join('');
    modalRecursos.innerHTML = recursosHTML;

    estado.favoritoActual = id;
    actualizarFavBtn();

    modalOverlay.classList.add('active');
    lucide.createIcons();
  }

  function actualizarFavBtn() {
    const favs = JSON.parse(localStorage.getItem('favoritos') || '[]');
    favBtn.classList.toggle('active', favs.includes(estado.favoritoActual));
  }

  function cerrarModal() {
    modalOverlay.classList.remove('active');
    estado.favoritoActual = null;
  }

  closeModal.addEventListener('click', cerrarModal);
  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) cerrarModal();
  });

  favBtn.addEventListener('click', () => {
    if (!estado.favoritoActual) return;
    let favs = JSON.parse(localStorage.getItem('favoritos') || '[]');
    if (favs.includes(estado.favoritoActual)) {
      favs = favs.filter(f => f !== estado.favoritoActual);
    } else {
      favs.push(estado.favoritoActual);
    }
    localStorage.setItem('favoritos', JSON.stringify(favs));
    actualizarFavBtn();
  });

  searchInput.addEventListener('input', e => {
    estado.busqueda = e.target.value;
    renderCards();
  });

  sortBtn.addEventListener('click', () => {
    estado.orden = estado.orden === 'asc' ? 'desc' : 'asc';
    sortBtn.innerHTML = `<i data-lucide="${estado.orden === 'asc' ? 'arrow-up-a-z' : 'arrow-down-z-a'}"></i>`;
    lucide.createIcons();
    renderCards();
  });

  renderTiers();
  renderCards();
}

// ===== Service Worker =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .catch(err => console.error('SW error:', err));
  });
}