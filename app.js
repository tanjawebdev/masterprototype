/**
 * ENIAC Output Monitor — Application Controller
 * Wires up the control panel UI to the animation engine.
 */

import { AnimationEngine } from './engine.js';

// ============================================
// Data Model — ENIAC Programmers
// ============================================

const PROGRAMMERS = {
  mcnulty: {
    name: 'Kay\nMcNulty',
    color: '#FFD600',
    year: '1945',
    role: 'programmer',
  },
  jennings: {
    name: 'Betty Jean\nJennings',
    color: '#FF6D00',
    year: '1945',
    role: 'programmer',
  },
  snyder: {
    name: 'Betty\nSnyder',
    color: '#FF1744',
    year: '1945',
    role: 'programmer',
  },
  wescoff: {
    name: 'Marlyn\nWescoff',
    color: '#2979FF',
    year: '1945',
    role: 'programmer',
  },
  bilas: {
    name: 'Frances\nBilas',
    color: '#00E676',
    year: '1945',
    role: 'programmer',
  },
  lichterman: {
    name: 'Ruth\nLichterman',
    color: '#D500F9',
    year: '1945',
    role: 'programmer',
  },
};

// ============================================
// DOM References
// ============================================

const canvas = document.getElementById('canvas');
const panelToggle = document.getElementById('panel-toggle');
const controlPanel = document.getElementById('control-panel');

const cardButtons = document.querySelectorAll('.card-btn');
const shapeButtons = document.querySelectorAll('.shape-btn');

const ctrlSpeed = document.getElementById('ctrl-speed');
const ctrlSize = document.getElementById('ctrl-size');
const ctrlAmount = document.getElementById('ctrl-amount');
const ctrlRotate = document.getElementById('ctrl-rotate');

const valSpeed = document.getElementById('val-speed');
const valSize = document.getElementById('val-size');
const valAmount = document.getElementById('val-amount');
const valRotate = document.getElementById('val-rotate');

// HUD elements
const hudName = document.getElementById('hud-name');
const hudYear = document.getElementById('hud-year');
const hudRole = document.getElementById('hud-role');
const hudRot = document.getElementById('hud-rot');
const hudScale = document.getElementById('hud-scale');
const hudSpeed = document.getElementById('hud-speed');
const hudShapeLabel = document.getElementById('hud-shape-label');

// ============================================
// Engine Init
// ============================================

const engine = new AnimationEngine(canvas);

// ============================================
// Active Color Management
// ============================================

function setActiveColor(color) {
  document.documentElement.style.setProperty('--active-color', color);
  document.documentElement.style.setProperty('--accent-glow', hexToGlow(color));
}

function hexToGlow(hex) {
  // Convert hex to rgba with alpha for glow
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.35)`;
}

// ============================================
// Panel Toggle
// ============================================

panelToggle.addEventListener('click', () => {
  const isOpen = controlPanel.classList.toggle('panel-open');
  controlPanel.classList.toggle('panel-closed', !isOpen);
  panelToggle.classList.toggle('active', isOpen);

  // Update toggle icon
  panelToggle.querySelector('svg').innerHTML = isOpen
    ? '<path d="M18 6L6 18M6 6l12 12"/>'
    : '<path d="M12 5v14M5 12h14"/>';
});

// ============================================
// Card Selection
// ============================================

let activeCard = null;

cardButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const personKey = btn.dataset.person;
    const person = PROGRAMMERS[personKey];
    if (!person) return;

    // Update active state
    cardButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCard = personKey;

    // Update engine
    engine.setConfig('color', person.color);

    // Update HUD
    hudName.innerHTML = person.name.replace('\n', '<br>');
    hudYear.textContent = person.year;
    hudRole.textContent = person.role;

    // Update color theme
    setActiveColor(person.color);

    // Trigger name animation
    hudName.style.animation = 'none';
    hudName.offsetHeight; // force reflow
    hudName.style.animation = 'fadeIn 0.8s var(--ease-out-expo) both';
  });
});

// ============================================
// Shape Selection
// ============================================

let activeShape = null;

shapeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const shape = btn.dataset.shape;

    // Update active state
    shapeButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeShape = shape;

    // Update engine
    engine.setConfig('shape', shape);

    // Initialize particles if this is the first shape selection
    engine.syncParticleCount(Math.round(parseFloat(ctrlAmount.value)));

    // Update HUD
    hudShapeLabel.textContent = shape;
  });
});

// ============================================
// Parameter Sliders
// ============================================

function bindSlider(input, output, configKey, hudElement, hudSuffix) {
  const update = () => {
    const val = parseFloat(input.value);
    const displayVal = Number.isInteger(val) ? val : val.toFixed(1);
    output.textContent = displayVal;
    engine.setConfig(configKey, val);

    if (hudElement && hudSuffix) {
      hudElement.textContent = `${displayVal} ${hudSuffix}`;
    }

    // Update slider fill via CSS custom property
    const pct = ((val - input.min) / (input.max - input.min)) * 100;
    input.style.background = `linear-gradient(to right, var(--active-color) 0%, var(--active-color) ${pct}%, rgba(255,255,255,0.08) ${pct}%)`;
  };

  input.addEventListener('input', update);
  update(); // Initialize
}

bindSlider(ctrlSpeed, valSpeed, 'speed', hudSpeed, 'speed');
bindSlider(ctrlSize, valSize, 'size', hudScale, 'scale');
bindSlider(ctrlAmount, valAmount, 'amount', null, null);
bindSlider(ctrlRotate, valRotate, 'rotate', hudRot, 'rot');

// ============================================
// Keyboard Shortcut — Toggle Panel
// ============================================

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    panelToggle.click();
  }
});

// ============================================
// Initial State
// ============================================

// Set initial color theme
setActiveColor('#FF4500');
