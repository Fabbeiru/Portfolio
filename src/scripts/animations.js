export function initScrollAnimations() {
    // Con "reducir movimiento" activado en el sistema no se oculta ni se anima
    // nada: el contenido se muestra tal cual desde el principio.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const cards = document.querySelectorAll('.card');
    const projects = document.querySelectorAll('.project');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideUp 0.6s ease-out forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    [...cards, ...projects].forEach(el => {
        el.style.animation = 'none';
        el.style.opacity = '0';
        observer.observe(el);
    });
}
