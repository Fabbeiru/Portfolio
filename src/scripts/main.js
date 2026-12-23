import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initScrollAnimations } from './animations.js';
import { initProjectModal } from './modal.js';
import { initCardCollapse } from './collapse.js';

// El script se carga con defer: cuando corre, el DOM ya está listo.
// initScrollAnimations se llama UNA sola vez: antes se repetía también en
// 'load', y esa segunda llamada volvía a ocultar las tarjetas ya animadas
// (parpadeo).
initTheme();
initNav();
initProjectModal();
initCardCollapse();
initScrollAnimations();
