import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initScrollAnimations } from './animations.js';
import { initProjectModal } from './modal.js';

initTheme();
initNav();
initProjectModal();

window.addEventListener('load', initScrollAnimations);
initScrollAnimations();
