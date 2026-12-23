export function initProjectModal() {
    const modal = document.getElementById('projectModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalTitle = document.getElementById('modalProjectTitle');
    const modalTech = document.getElementById('modalProjectTech');
    const modalStatus = document.getElementById('modalProjectStatus');
    const modalDescription = document.getElementById('modalProjectDescription');
    const modalDetails = document.getElementById('modalDetails');
    const modalLink = document.getElementById('modalProjectLink');
    const modalDemo = document.getElementById('modalProjectDemo');
    const modalImg = document.getElementById('modalProjectImg');
    const projectCards = document.querySelectorAll('.project');

    // Todo lo que no es el modal: mientras está abierto se marca `inert`, así
    // ni el teclado (Tab) ni los lectores de pantalla pueden salir del modal
    // hacia la página de fondo.
    const background = [...document.body.children].filter(el => el !== modal && el.tagName !== 'SCRIPT');

    // Elemento que tenía el foco antes de abrir (el botón "See more"), para
    // devolvérselo al cerrar y que el usuario de teclado no pierda su sitio.
    let returnFocusTo = null;

    // El scroll real de la página ocurre en <html> (documentElement), no en
    // <body> — bloquear solo body.style.overflow deja que la página de
    // fondo siga scrolleando en la mayoría de los navegadores. Hay que
    // bloquear ambos.
    function lockScroll() {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        // Con el scroll bloqueado desaparece el contenedor de scroll, y con
        // él el position:sticky del navbar, que se iba a su sitio original
        // (fuera de la vista). Mientras el modal está abierto se fija.
        document.documentElement.classList.add('modal-open');
    }

    function unlockScroll() {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        document.documentElement.classList.remove('modal-open');
    }

    function closeModal() {
        modal.classList.remove('active');
        background.forEach(el => { el.inert = false; });
        unlockScroll();
        if (returnFocusTo) {
            returnFocusTo.focus();
            returnFocusTo = null;
        }
    }

    // Lee los datos directamente de la card clickeada en vez de duplicarlos
    // en un objeto aparte — la card es la única fuente de verdad.
    function openModal(project) {
        const title = project.querySelector('h3').textContent;
        const tech = project.querySelector('.project-tech').textContent;
        const description = project.querySelector('p').textContent;
        const img = project.querySelector('.project-img').src;
        const { github, demo, details = '', wip } = project.dataset;

        modalTitle.textContent = title;
        modalTech.textContent = tech;
        modalStatus.hidden = wip !== 'true';
        modalDescription.textContent = description;
        modalImg.src = img;
        modalImg.alt = `${title} screenshot`;

        modalLink.hidden = !github;
        if (github) modalLink.href = github;

        modalDemo.hidden = !demo;
        if (demo) modalDemo.href = demo;

        // data-details llega como "Features: item uno • item dos • item tres" —
        // se separa la etiqueta de los items para armar una lista real en vez
        // de un párrafo con "•" corridos (más fácil de leer de un vistazo).
        modalDetails.replaceChildren();
        if (details) {
            const colonIndex = details.indexOf(':');
            const label = document.createElement('p');
            const labelStrong = document.createElement('strong');
            labelStrong.textContent = details.slice(0, colonIndex + 1);
            label.appendChild(labelStrong);

            const list = document.createElement('ul');
            details.slice(colonIndex + 1).split('•').forEach(item => {
                const trimmed = item.trim();
                if (!trimmed) return;
                const li = document.createElement('li');
                li.textContent = trimmed;
                list.appendChild(li);
            });

            modalDetails.append(label, list);
        }

        returnFocusTo = project.querySelector('.project-see-more');
        modal.classList.add('active');
        background.forEach(el => { el.inert = true; });
        lockScroll();
        modalClose.focus();
    }

    // El único control interactivo de cada tarjeta es su botón "See more"
    // (accesible por teclado de forma nativa). Hacer clic en cualquier otra
    // parte de la tarjeta también abre el modal, como atajo para ratón/táctil.
    projectCards.forEach(project => {
        project.addEventListener('click', () => openModal(project));
    });

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}
