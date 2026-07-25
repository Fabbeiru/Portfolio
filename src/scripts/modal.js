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

    // El scroll real de la página ocurre en <html> (documentElement), no en
    // <body> — bloquear solo body.style.overflow deja que la página de
    // fondo siga scrolleando en la mayoría de los navegadores. Hay que
    // bloquear ambos.
    function lockScroll() {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
    }

    function unlockScroll() {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
    }

    function closeModal() {
        modal.classList.remove('active');
        unlockScroll();
    }

    // Lee los datos directamente de la card clickeada en vez de duplicarlos
    // en un objeto aparte — la card es la única fuente de verdad.
    function openModal(project) {
        const title = project.querySelector('h3').textContent;
        const tech = project.querySelector('span').textContent;
        const description = project.querySelector('p').textContent;
        const img = project.querySelector('.project-img').src;
        const { github, demo, details, wip } = project.dataset;

        modalTitle.textContent = title;
        modalTech.textContent = tech;
        modalStatus.hidden = wip !== 'true';
        modalDescription.textContent = description;
        modalImg.src = img;
        modalImg.alt = title;

        if (github) {
            modalLink.href = github;
            modalLink.hidden = false;
        } else {
            modalLink.hidden = true;
        }

        if (demo) {
            modalDemo.href = demo;
            modalDemo.hidden = false;
        } else {
            modalDemo.hidden = true;
        }

        // data-details llega como "Features: item uno • item dos • item tres" —
        // se separa la etiqueta de los items para armar una lista real en vez
        // de un párrafo con "•" corridos (más fácil de leer de un vistazo).
        modalDetails.replaceChildren();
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

        modal.classList.add('active');
        lockScroll();
    }

    projectCards.forEach(project => {
        project.addEventListener('click', () => openModal(project));

        project.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                project.click();
            }
        });
    });

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}
