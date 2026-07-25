(() => {
  // src/scripts/theme.js
  function initTheme() {
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = themeToggle.querySelector("i");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const savedTheme = localStorage.getItem("theme") || (prefersDark ? "dark" : "light");
    function setTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("theme", theme);
      if (theme === "dark") {
        themeIcon.className = "fa-solid fa-sun";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
      } else {
        themeIcon.className = "fa-solid fa-moon";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
      }
    }
    setTheme(savedTheme);
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      setTheme(current === "dark" ? "light" : "dark");
    });
  }

  // src/scripts/nav.js
  function initNav() {
    function updateActiveLink() {
      const nav = document.querySelector("nav");
      const sections = document.querySelectorAll("section[id]");
      const navItems = document.querySelectorAll(".nav-item");
      if (window.scrollY > 50) {
        nav.classList.add("scrolled");
      } else {
        nav.classList.remove("scrolled");
      }
      let current = "";
      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 200) {
          current = section.getAttribute("id");
        }
      });
      navItems.forEach((item) => {
        item.classList.remove("active");
        if (item.getAttribute("href") === `#${current}`) {
          item.classList.add("active");
        }
      });
    }
    window.addEventListener("scroll", updateActiveLink);
    updateActiveLink();
  }

  // src/scripts/animations.js
  function initScrollAnimations() {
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
    function lockScroll() {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    }
    function unlockScroll() {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    function closeModal() {
      modal.classList.remove("active");
      unlockScroll();
    }
    function openModal(project) {
      const title = project.querySelector("h3").textContent;
      const tech = project.querySelector("span").textContent;
      const description = project.querySelector("p").textContent;
      const img = project.querySelector(".project-img").src;
      const { github, demo, details, wip } = project.dataset;
      modalTitle.textContent = title;
      modalTech.textContent = tech;
      modalStatus.hidden = wip !== "true";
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
      modalDetails.replaceChildren();
      const colonIndex = details.indexOf(":");
      const label = document.createElement("p");
      const labelStrong = document.createElement("strong");
      labelStrong.textContent = details.slice(0, colonIndex + 1);
      label.appendChild(labelStrong);
      const list = document.createElement("ul");
      details.slice(colonIndex + 1).split("\u2022").forEach((item) => {
        const trimmed = item.trim();
        if (!trimmed) return;
        const li = document.createElement("li");
        li.textContent = trimmed;
        list.appendChild(li);
      });
      modalDetails.append(label, list);
      modal.classList.add("active");
      lockScroll();
    }
    projectCards.forEach((project) => {
      project.addEventListener("click", () => openModal(project));
      project.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          project.click();
        }
      });
    });
    modalClose.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) {
        closeModal();
      }
    });
  }

  // src/scripts/main.js
  initTheme();
  initNav();
  initProjectModal();
  window.addEventListener("load", initScrollAnimations);
  initScrollAnimations();
})();
