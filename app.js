// ============================
// AL-FARIS · CONFIGURATOR APP
// ============================

const state = {
  step: 1,
  style: { name: 'Qamis Égyptien', price: 0 },
  fabric: { name: 'Coton Égyptien', price: 0 },
  color: { name: 'Blanc Ivoire', hex: '#FAF7F0' },
  collar: 'Col en V',
  length: 'Longueur Genoux',
  sleeves: 'Manches Longues',
  extras: [],
  basePrice: 89,
};

// Color map for live SVG preview
const colorMap = {
  ivoire:     '#FAF7F0',
  blanc:      '#FFFFFF',
  beige:      '#D4B896',
  gris:       '#C8C8C8',
  anthracite: '#555555',
  noir:       '#1A1A1A',
  vert:       '#2D5A27',
  sauge:      '#8FAF7A',
  'bleu-nuit':'#1A2E4A',
  paon:       '#1B6B8A',
  bordeaux:   '#6B1A2E',
  caramel:    '#C9863A',
};

// ---- STEP NAVIGATION ----
function goStep(n) {
  // mark old step done
  document.querySelector(`.step[data-step="${state.step}"]`)?.classList.add('done');
  document.getElementById(`panelStep${state.step}`)?.classList.remove('active');
  document.querySelector(`.step[data-step="${state.step}"]`)?.classList.remove('active');

  state.step = n;

  document.getElementById(`panelStep${n}`)?.classList.add('active');
  document.querySelector(`.step[data-step="${n}"]`)?.classList.add('active');
  document.querySelector(`.step[data-step="${n}"]`)?.classList.remove('done');

  // scroll to configurator top
  document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  updatePreview();
}

// ---- OPTION CARDS (style) ----
document.querySelectorAll('.option-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.style = { name: card.dataset.val, price: parseInt(card.dataset.price) || 0 };
    updatePreview();
  });
});

// ---- FABRIC CARDS ----
document.querySelectorAll('.fabric-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.fabric-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.fabric = { name: card.dataset.val, price: parseInt(card.dataset.price) || 0 };
    updatePreview();
  });
});

// ---- COLOR SWATCHES ----
document.querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    sw.classList.add('selected');
    state.color = { name: sw.dataset.val, hex: sw.querySelector('.swatch-circle').style.background };
    const radioVal = sw.querySelector('input[type=radio]')?.value;
    if (radioVal && colorMap[radioVal]) state.color.hex = colorMap[radioVal];
    updatePreview();
    updateSvgColor(state.color.hex);
  });
});

// ---- DETAIL CHIPS ----
document.querySelectorAll('.detail-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const name = chip.querySelector('input')?.name;
    if (!name) return;
    document.querySelectorAll(`.detail-chip input[name="${name}"]`).forEach(i => {
      i.closest('.detail-chip').classList.remove('selected');
    });
    chip.classList.add('selected');
    if (name === 'collar') state.collar = chip.dataset.val || chip.textContent.trim();
    if (name === 'length') state.length = chip.dataset.val || chip.textContent.trim();
    if (name === 'sleeves') state.sleeves = chip.dataset.val || chip.textContent.trim();
    updatePreview();
  });
});

// ---- EXTRAS ----
document.querySelectorAll('.extra-check input').forEach(cb => {
  cb.addEventListener('change', () => {
    const val = cb.value;
    const prices = { broderie: 20, boutons: 12, poches: 8, monogram: 25 };
    if (cb.checked) {
      if (!state.extras.includes(val)) state.extras.push(val);
    } else {
      state.extras = state.extras.filter(e => e !== val);
    }
    updatePreview();
  });
});

// ---- UPDATE PREVIEW ----
function updatePreview() {
  // Summary text
  document.getElementById('sumStyle').textContent  = state.style.name  || '—';
  document.getElementById('sumFabric').textContent = state.fabric.name || '—';
  document.getElementById('sumColor').textContent  = state.color.name  || '—';
  document.getElementById('sumCollar').textContent = state.collar      || '—';

  // Price
  const extraPrices = { broderie: 20, boutons: 12, poches: 8, monogram: 25 };
  const extraTotal = state.extras.reduce((sum, e) => sum + (extraPrices[e] || 0), 0);
  const total = state.basePrice + state.style.price + state.fabric.price + extraTotal;
  document.getElementById('sumPrice').textContent = total + '€';
  document.getElementById('orderPrice').textContent = total + '€';
}

// ---- SVG COLOR UPDATE ----
function updateSvgColor(hex) {
  const body    = document.getElementById('qamisBody');
  const sleeves = document.getElementById('qamisSleeves');
  const collar  = document.getElementById('qamisCollar');
  if (!body) return;

  // Darken for stroke
  const strokeHex = shadeColor(hex, -25);

  body.setAttribute('fill', hex);
  sleeves.setAttribute('fill', hex);
  body.setAttribute('stroke', strokeHex);
  sleeves.setAttribute('stroke', strokeHex);
  collar.setAttribute('fill', shadeColor(hex, -8));
  collar.setAttribute('stroke', strokeHex);
  document.getElementById('qamisOpening')?.setAttribute('stroke', strokeHex);

  // update button colors for dark fabrics
  const isDark = isColorDark(hex);
  document.querySelectorAll('#buttons circle').forEach(c => {
    c.setAttribute('fill', isDark ? 'rgba(255,255,255,.5)' : '#C9A96E');
  });
}

function shadeColor(color, percent) {
  let R = parseInt(color.slice(1,3), 16);
  let G = parseInt(color.slice(3,5), 16);
  let B = parseInt(color.slice(5,7), 16);
  R = Math.min(255, Math.max(0, R + percent * 2.55 | 0));
  G = Math.min(255, Math.max(0, G + percent * 2.55 | 0));
  B = Math.min(255, Math.max(0, B + percent * 2.55 | 0));
  return `#${R.toString(16).padStart(2,'0')}${G.toString(16).padStart(2,'0')}${B.toString(16).padStart(2,'0')}`;
}

function isColorDark(hex) {
  const R = parseInt(hex.slice(1,3),16);
  const G = parseInt(hex.slice(3,5),16);
  const B = parseInt(hex.slice(5,7),16);
  return (0.299*R + 0.587*G + 0.114*B) < 128;
}

// ---- SUBMIT ORDER ----
function submitOrder() {
  const fields = ['mHeight','mWeight','mChest','mWaist','mHips','mShoulder','mArm','mNeck'];
  const vals = fields.map(id => document.getElementById(id)?.value).filter(Boolean);
  if (vals.length < 4) {
    showToast('Veuillez renseigner au moins 4 mesures pour continuer.');
    return;
  }
  document.getElementById('modalOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.body.style.overflow = '';
  // reset to step 1
  goStep(1);
  document.querySelectorAll('#panelStep5 input[type=number]').forEach(i => i.value = '');
}

// click outside modal to close
document.getElementById('modalOverlay')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ---- SIZE GUIDE ----
function toggleGuide() {
  const el = document.getElementById('sizeGuide');
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

// ---- CONTACT FORM ----
function sendMessage(e) {
  e.preventDefault();
  showToast('✦ Message envoyé ! Nous vous répondrons dans les 24 heures.');
  e.target.reset();
}

// ---- TOAST ----
function showToast(msg) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '2rem', left: '50%',
    transform: 'translateX(-50%)',
    background: '#1A1610',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '50px',
    fontSize: '.9rem',
    fontWeight: '600',
    boxShadow: '0 8px 30px rgba(0,0,0,.3)',
    zIndex: '99999',
    maxWidth: '90vw',
    textAlign: 'center',
    animation: 'fadeIn .3s ease',
    borderLeft: '3px solid #C9A96E',
  });
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ---- NAVBAR SCROLL ----
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav?.classList.toggle('scrolled', window.scrollY > 60);
});

// ---- HAMBURGER ----
document.getElementById('hamburger')?.addEventListener('click', () => {
  document.getElementById('mobileMenu')?.classList.toggle('open');
});

// close mobile menu on link click
document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', () => {
    document.getElementById('mobileMenu')?.classList.remove('open');
  });
});

// ---- SMOOTH SCROLL for all nav links ----
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---- INTERSECTION OBSERVER (fade-in animations) ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.testimonial-card, .process-step, .gallery-item, .feature-chip').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  observer.observe(el);
});

document.addEventListener('DOMContentLoaded', () => {
  // add visible class via JS so CSS transitions fire
  const style = document.createElement('style');
  style.textContent = '.visible { opacity: 1 !important; transform: translateY(0) !important; }';
  document.head.appendChild(style);
  updatePreview();
});

// Initial call
updatePreview();
