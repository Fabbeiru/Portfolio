// Tarjetas de experiencia plegables.
//
// El recorte lo aplica este módulo, no el CSS: si el JS no carga, las
// descripciones se ven enteras y no se pierde contenido.
// Solo se pliegan las que se pasan del alto permitido (--desc-clamp, que
// cambia por breakpoint) con margen suficiente: un botón que destapa 20px
// sobra.
//
// Toda la lógica vive en evaluate(): se llama igual al arrancar que al
// redimensionar, así que no hay dos caminos que puedan desincronizarse. Esa
// era la causa del bug de resize: el botón se ocultaba en vez de quitarse y
// las tarjetas abiertas se saltaban el recálculo, con lo que al volver a una
// pantalla ancha quedaba un botón que ya no hacía falta.

const MIN_OVERFLOW = 48;

function label(button, expanded, title) {
    button.setAttribute('aria-expanded', String(expanded));
    // El nombre accesible incluye el puesto: con varios botones iguales en la
    // página, "Show more" a secas no dice de qué tarjeta es.
    button.setAttribute('aria-label',
        (expanded ? 'Show less about ' : 'Show more about ') + title);
    button.innerHTML = (expanded ? 'Show less' : 'Show more') +
        ' <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
}

function expand(desc) {
    desc.style.maxHeight = desc.scrollHeight + 'px';
    desc.classList.remove('is-clamped');
    desc.addEventListener('transitionend', function clear(e) {
        if (e.propertyName !== 'max-height') return;
        desc.style.maxHeight = '';
        desc.removeEventListener('transitionend', clear);
    });
}

function collapse(desc) {
    desc.style.maxHeight = desc.scrollHeight + 'px';
    requestAnimationFrame(() => {
        desc.classList.add('is-clamped');
        desc.style.maxHeight = '';
    });
}

function makeButton(entry) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'desc-toggle';
    button.setAttribute('aria-controls', entry.desc.id);
    label(button, false, entry.title);
    button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        if (expanded) collapse(entry.desc);
        else expand(entry.desc);
        label(button, !expanded, entry.title);
    });
    return button;
}

// Decide si esta descripción necesita recorte y deja el DOM en consecuencia.
// Respeta el estado abierto/cerrado que ya tuviera.
function evaluate(entry) {
    const desc = entry.desc;
    const wasExpanded = !!entry.button &&
        entry.button.getAttribute('aria-expanded') === 'true';

    // Medida limpia: sin recorte ni alturas en línea de una animación previa.
    desc.style.maxHeight = '';
    desc.classList.remove('is-clamped');
    const full = desc.scrollHeight;
    desc.classList.add('is-collapsible', 'is-clamped');
    const clamped = desc.clientHeight;

    if (full - clamped <= MIN_OVERFLOW) {
        // Ya no sobra contenido: fuera recorte y fuera botón (no basta con
        // ocultarlo, o reaparece con estado viejo).
        desc.classList.remove('is-collapsible', 'is-clamped');
        if (entry.button) {
            entry.button.remove();
            entry.button = null;
        }
        return;
    }

    if (!entry.button) {
        entry.button = makeButton(entry);
        desc.insertAdjacentElement('afterend', entry.button);
    }
    if (wasExpanded) desc.classList.remove('is-clamped');
    label(entry.button, wasExpanded, entry.title);
}

export function initCardCollapse() {
    const entries = [];
    document.querySelectorAll('.experience-wrapper .row article')
        .forEach((article, i) => {
            const desc = article.querySelector('.description');
            if (!desc) return;
            if (!desc.id) desc.id = 'experience-desc-' + i;
            const titleEl = article.querySelector('.title');
            entries.push({
                desc,
                button: null,
                title: titleEl ? titleEl.textContent.trim() : 'this role'
            });
        });

    entries.forEach(evaluate);

    // El script corre con defer, así que mide con la fuente de respaldo: con
    // Nunito ya cargada el texto ocupa otro alto y alguna tarjeta que debía
    // plegarse se quedaba entera. Se recalcula cuando las fuentes están.
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => entries.forEach(evaluate));
    }

    let timer;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(() => entries.forEach(evaluate), 150);
    });
}
