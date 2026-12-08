'use strict';

/**
 * Element toggle function
 */
const elementToggleFunc = function (elem) {
  elem.classList.toggle("active");
};

/**
 * Sidebar variables & toggle functionality for mobile
 */
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");
const sidebarBtnText = document.querySelector("[data-sidebar-btn-text]");

if (sidebarBtn && sidebar) {
  sidebarBtn.addEventListener("click", function () {
    elementToggleFunc(sidebar);
    if (sidebarBtnText) {
      sidebarBtnText.innerText = sidebar.classList.contains("active") 
        ? "Sembunyikan Kontak" 
        : "Tampilkan Kontak";
    }
  });
}

/**
 * Modal variables (for Portfolio & Blog previews)
 */
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalDate = document.querySelector("[data-modal-date]");
const modalText = document.querySelector("[data-modal-text]");
const modalMoreBtn = document.querySelector("[data-modal-more-btn]");

const openModal = function (title, categoryOrDate, text, imgSrc, url) {
  if (!modalContainer) return;

  if (modalTitle) modalTitle.innerText = title || "";
  if (modalDate) modalDate.innerText = categoryOrDate || "";
  if (modalText) modalText.innerText = text || "";
  if (modalImg && imgSrc) {
    modalImg.src = imgSrc;
    modalImg.alt = title || "Detail preview";
    modalImg.style.display = "block";
  } else if (modalImg) {
    modalImg.style.display = "none";
  }

  if (modalMoreBtn) {
    if (url && url !== "#" && !url.startsWith("#detail-")) {
      modalMoreBtn.href = url;
      modalMoreBtn.target = "_blank";
      modalMoreBtn.rel = "noopener noreferrer";
      modalMoreBtn.onclick = null;
    } else {
      modalMoreBtn.href = "#";
      modalMoreBtn.removeAttribute("target");
      modalMoreBtn.removeAttribute("rel");
      modalMoreBtn.onclick = function (e) {
        e.preventDefault();
        const toast = document.querySelector("[data-toast]");
        const toastMsg = document.querySelector("[data-toast-msg]");
        if (toast) {
          if (toastMsg) {
            toastMsg.innerText = "Informasi lengkap untuk \"" + (title || "item ini") + "\" sedang disiapkan.";
          }
          toast.classList.add("active");
          setTimeout(() => {
            toast.classList.remove("active");
          }, 3500);
        }
      };
    }
  }

  modalContainer.classList.add("active");
  if (overlay) overlay.classList.add("active");
};

const closeModal = function () {
  if (modalContainer) modalContainer.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
};

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
if (overlay) overlay.addEventListener("click", closeModal);

// Close modal on ESC key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && modalContainer && modalContainer.classList.contains("active")) {
    closeModal();
  }
});

// Attach modal events to portfolio items
const projectLinks = document.querySelectorAll("[data-project-link]");
projectLinks.forEach(link => {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    const title = this.dataset.title;
    const category = this.dataset.category;
    const text = this.dataset.text;
    const img = this.dataset.img;
    const url = this.dataset.url || this.getAttribute("href");
    openModal(title, category, text, img, url);
  });
});

/**
 * Portfolio filter functionality
 */
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-select-value]");
const filterBtns = document.querySelectorAll("[data-filter-btn]");
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {
  const normalizedSelected = (selectedValue || "").toLowerCase().trim();

  for (let i = 0; i < filterItems.length; i++) {
    const itemCategory = (filterItems[i].dataset.category || "").toLowerCase().trim();

    if (
      normalizedSelected === "all" ||
      normalizedSelected === "semua" ||
      normalizedSelected === "" ||
      normalizedSelected === itemCategory
    ) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }
  }
};

// Toggle select dropdown
if (select) {
  select.addEventListener("click", function (e) {
    e.stopPropagation();
    elementToggleFunc(this);
  });
}

// Close select when clicking outside
document.addEventListener("click", function (e) {
  if (select && select.classList.contains("active") && !select.contains(e.target)) {
    select.classList.remove("active");
  }
});

// Select dropdown items event
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function (e) {
    e.stopPropagation();
    const selectedCategory = this.dataset.selectItem || this.innerText;
    if (selectValue) selectValue.innerText = this.innerText;
    if (select) select.classList.remove("active");

    // Sync desktop buttons active state
    filterBtns.forEach(btn => {
      const btnCategory = btn.dataset.filterBtn || btn.innerText;
      if (btnCategory.toLowerCase().trim() === selectedCategory.toLowerCase().trim()) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    filterFunc(selectedCategory);
  });
}

// Large screen filter buttons event
for (let i = 0; i < filterBtns.length; i++) {
  filterBtns[i].addEventListener("click", function () {
    const selectedCategory = this.dataset.filterBtn || this.innerText;

    filterBtns.forEach(btn => btn.classList.remove("active"));
    this.classList.add("active");

    if (selectValue) selectValue.innerText = this.innerText;
    filterFunc(selectedCategory);
  });
}

/**
 * Page Navigation & Routing System (Path handling)
 * Handles:
 * - URL Hash changes (#tentang, #resume, #portofolio)
 * - Browser Back/Forward navigation
 * - Direct URL loading
 * - In-page links (e.g. CTA buttons)
 * - Indonesian and English aliases
 */
const pageAliases = {
  // Indonesian
  "tentang": "tentang",
  "resume": "resume",
  "riwayat": "resume",
  "portofolio": "portofolio",
  // English aliases
  "about": "tentang",
  "portfolio": "portofolio"
};

const pages = document.querySelectorAll("[data-page]");
const navigationLinks = document.querySelectorAll("[data-nav-link]");

const navigateToPage = function (targetPage, updateHash = true) {
  if (!targetPage) targetPage = "tentang";
  const cleanTarget = targetPage.toLowerCase().replace("#", "").trim();
  const canonicalPage = pageAliases[cleanTarget] || "tentang";

  let matchFound = false;

  // Activate matching page article
  pages.forEach(page => {
    const pageName = (page.dataset.page || "").toLowerCase().trim();
    if (pageName === canonicalPage) {
      page.classList.add("active");
      matchFound = true;
    } else {
      page.classList.remove("active");
    }
  });

  // Activate matching navbar link
  navigationLinks.forEach(link => {
    const linkTarget = (link.dataset.navLink || link.getAttribute("href") || "").toLowerCase().replace("#", "").trim();
    const resolvedLinkTarget = pageAliases[linkTarget] || linkTarget;

    if (resolvedLinkTarget === canonicalPage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Update browser address bar and history
  if (updateHash && window.location.hash !== `#${canonicalPage}`) {
    if (window.history && window.history.pushState) {
      window.history.pushState(null, "", `#${canonicalPage}`);
    } else {
      window.location.hash = canonicalPage;
    }
  }

  // Scroll smoothly to top
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// Event listener for all navbar links
navigationLinks.forEach(link => {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    const target = this.dataset.navLink || this.getAttribute("href") || "";
    navigateToPage(target, true);
  });
});

// Event listener for all in-page links starting with # (e.g. CTA buttons in Tentang section)
document.addEventListener("click", function (e) {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;

  const href = anchor.getAttribute("href");
  if (!href || href === "#" || href.startsWith("#detail-")) return;

  const targetPage = href.replace("#", "");
  if (pageAliases[targetPage]) {
    e.preventDefault();
    navigateToPage(targetPage, true);
  }
});

// Handle browser back and forward buttons
window.addEventListener("hashchange", function () {
  const currentHash = window.location.hash.replace("#", "");
  if (currentHash && pageAliases[currentHash]) {
    navigateToPage(currentHash, false);
  }
});

// Initial page route on load
window.addEventListener("DOMContentLoaded", function () {
  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && pageAliases[initialHash]) {
    navigateToPage(initialHash, false);
  } else {
    navigateToPage("tentang", false);
  }
});
