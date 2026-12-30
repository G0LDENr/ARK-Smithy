// ===== Splash screen (solo una vez por sesión) =====
const splash = document.getElementById('splash');

if (sessionStorage.getItem('splashShown') === 'true') {
  // Ya se mostró en esta sesión → quitar de inmediato
  splash.remove();
} else {
  // Primera vez → mostrar 3 segundos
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

// ===== Service Worker =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .catch(err => console.error('SW error:', err));
  });
}