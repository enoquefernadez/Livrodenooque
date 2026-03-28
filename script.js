// ── STARFIELD ──
(function() {
  const canvas = document.getElementById('stars-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStars() {
    stars = [];
    const count = 140;
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < 0.2;
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.3,
        alpha: Math.random(),
        speed: Math.random() * 0.008 + 0.003,
        color: isGold ? `rgba(201,168,76,` : `rgba(245,240,232,`
      });
    }
  }

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
      s.alpha += s.speed;
      if (s.alpha > 1 || s.alpha < 0) s.speed *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + s.alpha.toFixed(2) + ')';
      ctx.fill();
    });
    requestAnimationFrame(drawStars);
  }

  resize();
  createStars();
  drawStars();
  window.addEventListener('resize', () => { resize(); createStars(); });
})();

// ── INTERSECTION OBSERVER (reveal animations) ──
const revealEls = document.querySelectorAll('[data-reveal], .card:not(.visible)');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => observer.observe(el));

// ── VIDEO PLAY (overlay dismiss) ──
function playVideo(n) {
  const overlay = document.getElementById('vo' + n);
  const iframe  = document.getElementById('if' + n);
  const base    = iframe.getAttribute('data-src');
  if (base) {
    iframe.src = base + '&autoplay=1';
  }
  overlay.style.transition = 'opacity 0.4s ease';
  overlay.style.opacity = '0';
  overlay.style.pointerEvents = 'none';
  setTimeout(() => { overlay.style.display = 'none'; }, 400);
}

// ── STAR BUTTON TOGGLE ──
document.querySelectorAll('.star-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.textContent = btn.textContent === '☆' ? '★' : '☆';
    btn.style.color = btn.textContent === '★' ? 'var(--gold)' : '';
    btn.style.background = btn.textContent === '★' ? 'rgba(201,168,76,0.15)' : '';
  });
});

// ── SCROLL NUDGE (página se mexe para baixo e volta) ──
(function() {
  let nudged = false;
  
  function scrollNudge() {
    if (nudged || window.scrollY > 50) return;
    nudged = true;
    
    // Espera 3 segundos após carregar, depois faz o nudge
    setTimeout(() => {
      if (window.scrollY > 50) return;
      
      // Desce suavemente 80px
      window.scrollTo({ top: 80, behavior: 'smooth' });
      
      // Depois de 600ms, volta ao topo
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 600);
      
    }, 3000);
  }
  
  // Se o usuário rolar antes do nudge, cancela
  window.addEventListener('scroll', () => { 
    if (window.scrollY > 10) nudged = true; 
  }, { passive: true });
  
  scrollNudge();
})();

// ── DESBLOQUEAR FREQUÊNCIAS (WHATSAPP REDIRECT) ──
function unlockFreq() {
  window.open('https://wa.me/351964750992?text=Ol%C3%A1%21%20Tenho%20interesse%20em%20desbloquear%20as%20Frequ%C3%AAncias%20Sagradas%20dos%20Manuscritos%20de%20Enoque.%20Pode%20me%20enviar%20mais%20informa%C3%A7%C3%B5es%3F', '_blank');
}

// ── FREQUÊNCIAS SAGRADAS (Web Audio API) ──
(function() {
  let audioCtx = null;
  const activeFreqs = {};

  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  window.toggleFreq = function(hz) {
    const btn = document.getElementById('btn-' + hz);
    const ring = document.getElementById('ring-' + hz);
    const icon = btn.querySelector('.freq-btn-icon');

    // Se já está tocando, para
    if (activeFreqs[hz]) {
      const { osc, gain } = activeFreqs[hz];
      // Fade out suave
      gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.3);
      setTimeout(() => {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      }, 500);
      delete activeFreqs[hz];
      btn.classList.remove('active');
      ring.classList.remove('playing');
      icon.textContent = '▶';
      return;
    }

    // Parar qualquer outra frequência ativa
    Object.keys(activeFreqs).forEach(k => {
      const { osc, gain } = activeFreqs[k];
      gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
      setTimeout(() => { osc.stop(); osc.disconnect(); gain.disconnect(); }, 400);
      const otherBtn = document.getElementById('btn-' + k);
      const otherRing = document.getElementById('ring-' + k);
      if (otherBtn) { otherBtn.classList.remove('active'); otherBtn.querySelector('.freq-btn-icon').textContent = '▶'; }
      if (otherRing) otherRing.classList.remove('playing');
      delete activeFreqs[k];
    });

    // Criar novo tom
    const ctx = getAudioCtx();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(hz, ctx.currentTime);

    // Volume suave
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.setTargetAtTime(0.15, ctx.currentTime, 0.5);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start();

    activeFreqs[hz] = { osc: oscillator, gain: gainNode };
    btn.classList.add('active');
    ring.classList.add('playing');
    icon.textContent = '⏸';
  };
})();
