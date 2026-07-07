/**
 * bg-engine.js — Dynamic animated canvas background based on weather condition
 */

let animFrame = null;
let particles = [];
let currentCondition = 'clear';

const canvas = document.getElementById('bg-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

function resize() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

/* ---- Particle factories ---- */

function makeRainDrop() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    len: Math.random() * 20 + 10,
    speed: Math.random() * 6 + 8,
    opacity: Math.random() * 0.4 + 0.2,
    type: 'rain',
  };
}

function makeSnowflake() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 3 + 1,
    speed: Math.random() * 1.5 + 0.5,
    drift: Math.random() * 0.5 - 0.25,
    opacity: Math.random() * 0.6 + 0.3,
    type: 'snow',
  };
}

function makeStar() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height * 0.7,
    r: Math.random() * 1.5 + 0.5,
    opacity: Math.random() * 0.8 + 0.2,
    twinkleSpeed: Math.random() * 0.02 + 0.005,
    twinkleDir: Math.random() > 0.5 ? 1 : -1,
    type: 'star',
  };
}

/* ---- Initialize particles based on condition ---- */

function initParticles(condition) {
  particles = [];
  if (condition === 'rain' || condition === 'drizzle' || condition === 'thunderstorm') {
    const count = condition === 'drizzle' ? 60 : 120;
    for (let i = 0; i < count; i++) particles.push(makeRainDrop());
  } else if (condition === 'snow') {
    for (let i = 0; i < 80; i++) particles.push(makeSnowflake());
  } else if (condition === 'clear-night') {
    for (let i = 0; i < 150; i++) particles.push(makeStar());
  }
}

/* ---- Background gradient per condition ---- */

const BG_GRADIENTS = {
  'clear':        ['#0b2545', '#0e4a7c'],
  'clear-night':  ['#050d1a', '#0b1530'],
  'clouds':       ['#1a1f2e', '#2d3748'],
  'rain':         ['#0f172a', '#1e3a5f'],
  'drizzle':      ['#111827', '#1e3a5f'],
  'thunderstorm': ['#0a0d1a', '#1a0a2e'],
  'snow':         ['#1a2a3a', '#2a3f55'],
  'mist':         ['#1f2937', '#374151'],
  'fog':          ['#1f2937', '#374151'],
  'haze':         ['#1f1a0f', '#3a2f10'],
  'smoke':        ['#1a1512', '#2d2520'],
  'dust':         ['#2a1f0a', '#3d2e10'],
  'default':      ['#0b0f1a', '#151b2e'],
};

/* ---- Lightning flicker state ---- */
let lightningTimer = 0;
let lightningOpacity = 0;

/* ---- Draw loop ---- */

function draw(timestamp) {
  if (!ctx) return;
  const { width, height } = canvas;

  // Background gradient
  const key = BG_GRADIENTS[currentCondition] ? currentCondition : 'default';
  const [c1, c2] = BG_GRADIENTS[key];
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Lightning overlay
  if (currentCondition === 'thunderstorm') {
    lightningTimer -= 1;
    if (lightningTimer <= 0) {
      lightningTimer = Math.random() * 200 + 80;
      lightningOpacity = 0.6;
    }
    if (lightningOpacity > 0) {
      ctx.fillStyle = `rgba(200, 210, 255, ${lightningOpacity})`;
      ctx.fillRect(0, 0, width, height);
      lightningOpacity = Math.max(0, lightningOpacity - 0.04);
    }
  }

  // Draw particles
  particles.forEach((p, i) => {
    ctx.save();
    if (p.type === 'rain') {
      ctx.strokeStyle = `rgba(147, 197, 253, ${p.opacity})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 1, p.y + p.len);
      ctx.stroke();
      p.y += p.speed;
      p.x -= 0.5;
      if (p.y > height + p.len) {
        particles[i] = makeRainDrop();
        particles[i].y = -particles[i].len;
      }
    } else if (p.type === 'snow') {
      ctx.fillStyle = `rgba(220, 240, 255, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.y += p.speed;
      p.x += Math.sin(timestamp * 0.001 + i) * p.drift;
      if (p.y > height + p.r) {
        particles[i] = makeSnowflake();
        particles[i].y = -particles[i].r;
      }
    } else if (p.type === 'star') {
      p.opacity += p.twinkleSpeed * p.twinkleDir;
      if (p.opacity > 1)   { p.opacity = 1;   p.twinkleDir = -1; }
      if (p.opacity < 0.1) { p.opacity = 0.1; p.twinkleDir =  1; }
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  animFrame = requestAnimationFrame(draw);
}

/* ---- Map OWM icon code to internal condition key ---- */

function iconToCondition(icon, mainDesc) {
  const desc = (mainDesc || '').toLowerCase();
  const isNight = icon && icon.endsWith('n');

  if (desc.includes('thunder')) return 'thunderstorm';
  if (desc.includes('drizzle')) return 'drizzle';
  if (desc.includes('rain'))    return 'rain';
  if (desc.includes('snow') || desc.includes('sleet')) return 'snow';
  if (desc.includes('mist') || desc.includes('fog'))   return 'mist';
  if (desc.includes('haze'))    return 'haze';
  if (desc.includes('smoke'))   return 'smoke';
  if (desc.includes('dust') || desc.includes('sand')) return 'dust';
  if (desc.includes('cloud'))   return 'clouds';
  if (desc.includes('clear') && isNight) return 'clear-night';
  if (desc.includes('clear'))   return 'clear';
  return 'default';
}

/* ---- Public API ---- */

/**
 * Update the background engine with new weather data.
 * @param {string} icon      - OWM icon code (e.g. "10d")
 * @param {string} mainDesc  - Weather description (e.g. "light rain")
 */
export function updateBackground(icon, mainDesc) {
  const condition = iconToCondition(icon, mainDesc);
  if (condition === currentCondition) return;
  currentCondition = condition;
  initParticles(condition);
}

/* ---- Start the engine ---- */
export function startBgEngine() {
  if (animFrame) cancelAnimationFrame(animFrame);
  resize();
  animFrame = requestAnimationFrame(draw);
}
