// ── Header scroll
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ── Menu mobile
const btnMenu = document.getElementById('btnMenu');
const nav     = document.getElementById('nav');

function fecharMenu() {
  nav?.classList.remove('open');
  const icon = btnMenu?.querySelector('i');
  if (icon) {
    icon.classList.add('fa-bars');
    icon.classList.remove('fa-times');
  }
}

if (btnMenu && nav) {
  btnMenu.addEventListener('click', () => {
    nav.classList.toggle('open');
    const icon = btnMenu.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-times');
    dropdown?.classList.remove('open'); // 👈 adicionar
  });
}

// ── Fechar menu ao clicar em link (mobile)
document.querySelectorAll('.dropdown-item, .nav-agendas').forEach(item => {
  item.addEventListener('click', fecharMenu);
});

// ── Dropdown "Produtos"
const dropdown = document.getElementById('navDropdown');
const toggle   = document.getElementById('dropdownToggle');

if (dropdown && toggle) {
  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });
}

// ── Fechar menu ao redimensionar para desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    fecharMenu();
    dropdown?.classList.remove('open');
  }
});
