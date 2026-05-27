const WHATSAPP_NUMBER = "918955712839";

const products = [
  {
    id: "fresh-table",
    name: "Fresh Table Potatoes",
    category: "fresh",
    badge: "New crop",
    image: "assets/potato-bags-close.jpeg",
    description: "Clean, firm potatoes selected for everyday retail, hotel, and kitchen requirements.",
    specs: ["25 kg / 50 kg", "Medium size", "Table grade"],
    rate: "Request current rate",
  },
  {
    id: "bulk-jute",
    name: "Bulk Jute Sack Lots",
    category: "bulk",
    badge: "Wholesale",
    image: "assets/potato-bags-field.jpeg",
    description: "High-volume sacks arranged for traders, mandis, distributors, and market movement.",
    specs: ["50 kg sacks", "Lot supply", "Field packed"],
    rate: "Quote by quantity",
  },
  {
    id: "sorted-premium",
    name: "Premium Sorted Potatoes",
    category: "fresh",
    badge: "Sorted",
    image: "assets/potato-hand-sorting.jpeg",
    description: "Hand-checked lots for buyers who need better presentation and consistent sizing.",
    specs: ["Washed option", "Checked lots", "Retail ready"],
    rate: "Share requirement",
  },
  {
    id: "seed-lots",
    name: "Seed Potato Lots",
    category: "seed",
    badge: "Seed supply",
    image: "assets/potato-green-field.jpeg",
    description: "Crop-focused potato lots for cultivation planning, seasonal planting, and grower demand.",
    specs: ["Seasonal", "Farm source", "Advance booking"],
    rate: "Check availability",
  },
  {
    id: "harvest-grade",
    name: "Harvest Grade Potatoes",
    category: "bulk",
    badge: "Field lot",
    image: "assets/potato-large-harvest.jpeg",
    description: "Freshly lifted potatoes prepared in larger lots for fast buyer pickup and dispatch.",
    specs: ["Mixed size", "Bulk movement", "Fresh harvest"],
    rate: "Discuss lot rate",
  },
  {
    id: "market-grade",
    name: "Market Grade Selection",
    category: "fresh",
    badge: "Market ready",
    image: "assets/potato-jute-pile.jpeg",
    description: "Balanced quality and quantity for vendors, wholesalers, and commercial kitchens.",
    specs: ["Graded sacks", "Flexible quantity", "Daily trade"],
    rate: "Ask on WhatsApp",
  },
];

const inquiry = new Map();

const productGrid = document.querySelector("[data-product-grid]");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const filterLinks = [...document.querySelectorAll("[data-filter-link]")];
const inquiryCount = document.querySelector("[data-inquiry-count]");
const inquiryItems = document.querySelector("[data-inquiry-items]");
const drawer = document.querySelector("[data-inquiry-drawer]");
const menuPanel = document.querySelector("[data-menu-panel]");
const overlay = document.querySelector("[data-overlay]");
const inquiryWhatsApp = document.querySelector("[data-inquiry-whatsapp]");
const header = document.querySelector("#siteHeader");

function createWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function baseMessage() {
  return [
    "Hello Olive Edge,",
    "",
    "I want to inquire about potato supply.",
    "Please share current availability, rate, packing, and dispatch details.",
  ].join("\n");
}

function inquiryMessage() {
  const selected = [...inquiry.entries()].map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `- ${product.name} x ${quantity}`;
  });

  if (!selected.length) {
    return baseMessage();
  }

  return [
    "Hello Olive Edge,",
    "",
    "I want to inquire about these potato products:",
    ...selected,
    "",
    "Please share current rate, availability, packing size, and dispatch options.",
  ].join("\n");
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function renderProducts(filter = "all") {
  const visibleProducts = filter === "all" ? products : products.filter((product) => product.category === filter);

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-card__media">
            <img src="${product.image}" alt="${product.name}" />
            <span class="product-card__badge">${product.badge}</span>
          </div>
          <div class="product-card__body">
            <div>
              <h3>${product.name}</h3>
              <p>${product.description}</p>
            </div>
            <div class="product-meta">
              ${product.specs.map((spec) => `<span>${spec}</span>`).join("")}
            </div>
            <div class="product-card__foot">
              <div class="product-card__rate">
                <span>Trade rate</span>
                <strong>${product.rate}</strong>
              </div>
              <button class="mini-button" type="button" data-add-inquiry="${product.id}">
                <i data-lucide="plus"></i>
                Add Inquiry
              </button>
            </div>
          </div>
        </article>
      `,
    )
    .join("");

  document.querySelectorAll("[data-add-inquiry]").forEach((button) => {
    button.addEventListener("click", () => addInquiry(button.dataset.addInquiry));
  });

  refreshIcons();
}

function setFilter(filter) {
  filterButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === filter);
  });
  renderProducts(filter);
}

function addInquiry(id) {
  inquiry.set(id, (inquiry.get(id) || 0) + 1);
  renderInquiry();
  openDrawer();
}

function updateInquiry(id, delta) {
  const nextQuantity = (inquiry.get(id) || 0) + delta;
  if (nextQuantity <= 0) {
    inquiry.delete(id);
  } else {
    inquiry.set(id, nextQuantity);
  }
  renderInquiry();
}

function renderInquiry() {
  const count = [...inquiry.values()].reduce((total, quantity) => total + quantity, 0);
  inquiryCount.textContent = count;
  inquiryWhatsApp.href = createWhatsAppUrl(inquiryMessage());

  document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
    link.href = createWhatsAppUrl(baseMessage());
    link.target = "_blank";
    link.rel = "noopener";
  });

  inquiryWhatsApp.target = "_blank";
  inquiryWhatsApp.rel = "noopener";

  if (!count) {
    inquiryItems.innerHTML = `<div class="empty-state">No product lots selected.</div>`;
    refreshIcons();
    return;
  }

  inquiryItems.innerHTML = [...inquiry.entries()]
    .map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return `
        <div class="inquiry-item">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h4>${product.name}</h4>
            <p>${product.rate}</p>
            <div class="qty-row">
              <button type="button" aria-label="Decrease ${product.name}" data-qty-minus="${product.id}">
                <i data-lucide="minus"></i>
              </button>
              <span>${quantity}</span>
              <button type="button" aria-label="Increase ${product.name}" data-qty-plus="${product.id}">
                <i data-lucide="plus"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  document.querySelectorAll("[data-qty-minus]").forEach((button) => {
    button.addEventListener("click", () => updateInquiry(button.dataset.qtyMinus, -1));
  });

  document.querySelectorAll("[data-qty-plus]").forEach((button) => {
    button.addEventListener("click", () => updateInquiry(button.dataset.qtyPlus, 1));
  });

  refreshIcons();
}

function setOverlay(visible) {
  overlay.classList.toggle("is-visible", visible);
  document.body.classList.toggle("is-locked", visible);
}

function openDrawer() {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  menuPanel.classList.remove("is-open");
  menuPanel.setAttribute("aria-hidden", "true");
  setOverlay(true);
}

function closeDrawer() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  setOverlay(menuPanel.classList.contains("is-open"));
}

function openMenu() {
  menuPanel.classList.add("is-open");
  menuPanel.setAttribute("aria-hidden", "false");
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  setOverlay(true);
}

function closeMenu() {
  menuPanel.classList.remove("is-open");
  menuPanel.setAttribute("aria-hidden", "true");
  setOverlay(drawer.classList.contains("is-open"));
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

filterLinks.forEach((link) => {
  link.addEventListener("click", () => setFilter(link.dataset.filterLink));
});

document.querySelectorAll("[data-inquiry-open]").forEach((button) => {
  button.addEventListener("click", openDrawer);
});

document.querySelector("[data-inquiry-close]").addEventListener("click", closeDrawer);
document.querySelector("[data-menu-open]").addEventListener("click", openMenu);
document.querySelector("[data-menu-close]").addEventListener("click", closeMenu);

document.querySelectorAll("[data-mobile-link]").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.querySelector("[data-clear-inquiry]").addEventListener("click", () => {
  inquiry.clear();
  renderInquiry();
});

overlay.addEventListener("click", () => {
  closeDrawer();
  closeMenu();
});

window.addEventListener("scroll", () => {
  header.classList.toggle("is-compact", window.scrollY > 30);
});

renderProducts();
renderInquiry();
refreshIcons();
