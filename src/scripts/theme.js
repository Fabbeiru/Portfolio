// El tema inicial ya lo puso theme-init.js en el <head> (antes de pintar);
// aquí solo se sincroniza el botón y se gestionan los cambios.
//
// Sin elección guardada, la web sigue al sistema operativo, también si este
// cambia con la página abierta. Solo cuando el usuario pulsa el botón se
// guarda su elección en localStorage, y a partir de ahí esa elección manda.
export function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('i');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function hasSavedChoice() {
        try {
            return localStorage.getItem('theme') !== null;
        } catch {
            return false;
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            themeIcon.className = 'fa-solid fa-sun';
            themeToggle.setAttribute('aria-label', 'Switch to light mode');
        } else {
            themeIcon.className = 'fa-solid fa-moon';
            themeToggle.setAttribute('aria-label', 'Switch to dark mode');
        }
    }

    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
            localStorage.setItem('theme', next);
        } catch {
            // sin almacenamiento, el cambio dura solo esta visita
        }
    });

    systemDark.addEventListener('change', (e) => {
        if (!hasSavedChoice()) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });
}
