export function initNav() {
    // Se buscan una vez: no cambian, y el handler de scroll corre muchísimas veces.
    const nav = document.querySelector('nav');
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-item');
    let ticking = false;

    function updateActiveLink() {
        ticking = false;
        nav.classList.toggle('scrolled', window.scrollY > 50);

        let current = '';
        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - 200) {
                current = section.id;
            }
        });

        navItems.forEach(item => {
            const isActive = item.getAttribute('href') === `#${current}`;
            item.classList.toggle('active', isActive);
            // Indica a lectores de pantalla en qué sección se está.
            // (el logo, href="#", no cuenta como sección)
            if (isActive && current) {
                item.setAttribute('aria-current', 'location');
            } else {
                item.removeAttribute('aria-current');
            }
        });
    }

    // Como mucho una actualización por frame, en vez de una por evento de scroll.
    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateActiveLink);
        }
    }, { passive: true });
    updateActiveLink();
}
