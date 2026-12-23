(() => {
  // src/scripts/theme.js
  function initTheme() {
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = themeToggle.querySelector("i");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    function hasSavedChoice() {
      try {
        return localStorage.getItem("theme") !== null;
      } catch {
        return false;
      }
    }
    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (theme === "dark") {
        themeIcon.className = "fa-solid fa-sun";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
      } else {
        themeIcon.className = "fa-solid fa-moon";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
      }
    }
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch {
      }
    });
    systemDark.addEventListener("change", (e) => {
      if (!hasSavedChoice()) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });
  }

  // src/scripts/nav.js
  function initNav() {
    const nav = document.querySelector("nav");
    const sections = document.querySelectorAll("section[id]");
    const navItems = document.querySelectorAll(".nav-item");
    let ticking = false;
    function updateActiveLink() {
      ticking = false;
      nav.classList.toggle("scrolled", window.scrollY > 50);
      let current = "";
      sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 200) {
          current = section.id;
        }
      });
      navItems.forEach((item) => {
        const isActive = item.getAttribute("href") === `#${current}`;
        item.classList.toggle("active", isActive);
        if (isActive && current) {
          item.setAttribute("aria-current", "location");
        } else {
          item.removeAttribute("aria-current");
        }
      });
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateActiveLink);
      }
    }, { passive: true });
    updateActiveLink();
  }

  // src/scripts/animations.js
  function initScrollAnimations() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const cards = document.querySelectorAll(".card");
    const projects = document.querySelectorAll(".project");
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -100px 0px"
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.animation = "slideUp 0.6s ease-out forwards";
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    [...cards, ...projects].forEach((el) => {
      el.style.animation = "none";
      el.style.opacity = "0";
      observer.observe(el);
    });
  }

  // src/scripts/modal.js
  function initProjectModal() {
    const modal = document.getElementById("projectModal");
    const modalOverlay = document.getElementById("modalOverlay");
    const modalClose = document.getElementById("modalClose");
    const modalTitle = document.getElementById("modalProjectTitle");
    const modalTech = document.getElementById("modalProjectTech");
    const modalStatus = document.getElementById("modalProjectStatus");
    const modalDescription = document.getElementById("modalProjectDescription");
    const modalDetails = document.getElementById("modalDetails");
    const modalLink = document.getElementById("modalProjectLink");
    const modalDemo = document.getElementById("modalProjectDemo");
    const modalImg = document.getElementById("modalProjectImg");
    const projectCards = document.querySelectorAll(".project");
    const background = [...document.body.children].filter((el) => el !== modal && el.tagName !== "SCRIPT");
    let returnFocusTo = null;
    function lockScroll() {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.documentElement.classList.add("modal-open");
    }
    function unlockScroll() {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.documentElement.classList.remove("modal-open");
    }
    function closeModal() {
      modal.classList.remove("active");
      background.forEach((el) => {
        el.inert = false;
      });
      unlockScroll();
      if (returnFocusTo) {
        returnFocusTo.focus();
        returnFocusTo = null;
      }
    }
    function openModal(project) {
      const title = project.querySelector("h3").textContent;
      const tech = project.querySelector(".project-tech").textContent;
      const description = project.querySelector("p").textContent;
      const img = project.querySelector(".project-img").src;
      const { github, demo, details = "", wip } = project.dataset;
      modalTitle.textContent = title;
      modalTech.textContent = tech;
      modalStatus.hidden = wip !== "true";
      modalDescription.textContent = description;
      modalImg.src = img;
      modalImg.alt = `${title} screenshot`;
      modalLink.hidden = !github;
      if (github) modalLink.href = github;
      modalDemo.hidden = !demo;
      if (demo) modalDemo.href = demo;
      modalDetails.replaceChildren();
      if (details) {
        const colonIndex = details.indexOf(":");
        const label2 = document.createElement("p");
        const labelStrong = document.createElement("strong");
        labelStrong.textContent = details.slice(0, colonIndex + 1);
        label2.appendChild(labelStrong);
        const list = document.createElement("ul");
        details.slice(colonIndex + 1).split("\u2022").forEach((item) => {
          const trimmed = item.trim();
          if (!trimmed) return;
          const li = document.createElement("li");
          li.textContent = trimmed;
          list.appendChild(li);
        });
        modalDetails.append(label2, list);
      }
      returnFocusTo = project.querySelector(".project-see-more");
      modal.classList.add("active");
      background.forEach((el) => {
        el.inert = true;
      });
      lockScroll();
      modalClose.focus();
    }
    projectCards.forEach((project) => {
      project.addEventListener("click", () => openModal(project));
    });
    modalClose.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) {
        closeModal();
      }
    });
  }

  // src/scripts/collapse.js
  var MIN_OVERFLOW = 48;
  function label(button, expanded, title) {
    button.setAttribute("aria-expanded", String(expanded));
    button.setAttribute(
      "aria-label",
      (expanded ? "Show less about " : "Show more about ") + title
    );
    button.innerHTML = (expanded ? "Show less" : "Show more") + ' <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
  }
  function expand(desc) {
    desc.style.maxHeight = desc.scrollHeight + "px";
    desc.classList.remove("is-clamped");
    desc.addEventListener("transitionend", function clear(e) {
      if (e.propertyName !== "max-height") return;
      desc.style.maxHeight = "";
      desc.removeEventListener("transitionend", clear);
    });
  }
  function collapse(desc) {
    desc.style.maxHeight = desc.scrollHeight + "px";
    requestAnimationFrame(() => {
      desc.classList.add("is-clamped");
      desc.style.maxHeight = "";
    });
  }
  function makeButton(entry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "desc-toggle";
    button.setAttribute("aria-controls", entry.desc.id);
    label(button, false, entry.title);
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      if (expanded) collapse(entry.desc);
      else expand(entry.desc);
      label(button, !expanded, entry.title);
    });
    return button;
  }
  function evaluate(entry) {
    const desc = entry.desc;
    const wasExpanded = !!entry.button && entry.button.getAttribute("aria-expanded") === "true";
    desc.style.maxHeight = "";
    desc.classList.remove("is-clamped");
    const full = desc.scrollHeight;
    desc.classList.add("is-collapsible", "is-clamped");
    const clamped = desc.clientHeight;
    if (full - clamped <= MIN_OVERFLOW) {
      desc.classList.remove("is-collapsible", "is-clamped");
      if (entry.button) {
        entry.button.remove();
        entry.button = null;
      }
      return;
    }
    if (!entry.button) {
      entry.button = makeButton(entry);
      desc.insertAdjacentElement("afterend", entry.button);
    }
    if (wasExpanded) desc.classList.remove("is-clamped");
    label(entry.button, wasExpanded, entry.title);
  }
  function initCardCollapse() {
    const entries = [];
    document.querySelectorAll(".experience-wrapper .row article").forEach((article, i) => {
      const desc = article.querySelector(".description");
      if (!desc) return;
      if (!desc.id) desc.id = "experience-desc-" + i;
      const titleEl = article.querySelector(".title");
      entries.push({
        desc,
        button: null,
        title: titleEl ? titleEl.textContent.trim() : "this role"
      });
    });
    entries.forEach(evaluate);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => entries.forEach(evaluate));
    }
    let timer;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => entries.forEach(evaluate), 150);
    });
  }

  // src/scripts/main.js
  initTheme();
  initNav();
  initProjectModal();
  initCardCollapse();
  initScrollAnimations();
})();
