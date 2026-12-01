let products = [];
let outlets = [];
let aggregateProductStock = new Map();
let outletCatalogRequest = 0;
const formatRupiah = (amount) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(amount);

const productGrid = document.getElementById("product-grid");
const categoryList = document.getElementById("category-list");
const categoryScrollPrevious = document.getElementById("category-scroll-previous");
const categoryScrollNext = document.getElementById("category-scroll-next");
const searchInput = document.getElementById("search-input");
const menuCount = document.getElementById("menu-count");
const emptyState = document.getElementById("empty-state");
const cartDrawer = document.getElementById("cart-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const checkoutModal = document.getElementById("checkout-modal");
const checkoutCustomerNote = document.getElementById("checkout-customer-note");
const checkoutNoteCount = document.getElementById("checkout-note-count");
const confirmationModal = document.getElementById("order-confirmation");
const toast = document.getElementById("toast");
const assistantPanel = document.getElementById("assistant-panel");
const assistantHistoryToggle = document.getElementById("assistant-history-toggle");
const assistantHistorySection = document.getElementById("assistant-history");
const assistantHistoryList = document.getElementById("assistant-history-list");
const assistantClearHistory = document.getElementById("assistant-clear-history");
const smartBundleCard = document.getElementById("smart-bundle");
const assistantPersonalizationToggle = document.getElementById("assistant-personalization-toggle");
const assistantPersonalizationNote = document.getElementById("assistant-personalization-note");
let activeCategory = "All";
let cart = {};
let productOptions = {};
let currentCustomer = null;
let activeSmartBundle = null;
let smartBundleOffer = null;
let smartBundleRequest = 0;
let csrfToken = "";
let apiAvailable = false;
let lastOrder = null;
let pendingAddProductId = null;
let pendingAddQuantity = 1;
let voiceEnabled = true;
let assistantBusy = false;
let assistantConversation = [];
let assistantThreads = [];
let activeAssistantThreadId = null;
let assistantHistoryStorageKey = "kenangan-kopi-ai-history-v1-guest";
let menuActivityStorageKey = "kenangan-kopi-menu-activity-v1-guest";
let assistantHistoryStorageWarningShown = false;
let assistantHistoryStorageUsable = true;
let otpLoginPending = false;
let registerOtpPending = false;
let otpConfigured = false;
let pushPublicKey = "";
let toastTimer;
let pendingFavoriteProductId = null;
let pendingFavoritesView = false;
let featuredProduct = null;
let featuredRotationTimer = null;
let pauseFeaturedRotationUntil = 0;
let featuredSwipeStart = null;
let ignoreFeaturedClickUntil = 0;
let categoryDrag = null;
let ignoreCategoryClickUntil = 0;
let profilePhotoImage = null;
let profilePhotoObjectUrl = "";
let profilePhotoOffset = { x: 0, y: 0 };
let profilePhotoZoom = 1;
let profilePhotoPointer = null;
const FAVORITES_FILTER = "__favorites";
let favoriteProductIds = new Set();
const legacyCartProducts = {
  "kenangan-mantan": "favorite-kopi-kenangan-mantan",
  "kopi-kenangan": "resto-s-picks-kopi-kenangan-mantan",
  americano: "coffee-category-americano",
  "matcha-latte": "non-coffee-matcha-latte",
  "cokelat-kampung": "non-coffee-dutch-chocolate",
  "roti-srikaya": "food-roti-srikaya",
  "croissant-butter": "food-butter-croissant",
  "aren-latte": "resto-s-picks-creamy-aren-latte"
};
const categoryOrder = [
  "Favorite", "Resto's Picks", "Toffee Nut", "Dubai Royal Pistachio",
  "Little Kenangan", "Signature Bake", "Kenangan Frappe", "Oatside Series",
  "Pasal Hemat", "Coffee Category", "Non Coffee", "Food"
];
const categoryLabels = { "Pasal Hemat": "Value Deals" };

function displayCategory(category) {
  return categoryLabels[category] || category;
}

function displayBadge(badge) {
  return ({ Favorit: "Favorite", Promo: "Offer" })[badge] || badge;
}

function iconMarkup(name, className = "icon") {
  return `<svg class="${className}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

async function updateCatalogForOutlet(outletId) {
  const requestId = ++outletCatalogRequest;
  if (!outletId) {
    products = products.map((product) => ({
      ...product,
      stock: aggregateProductStock.get(product.id) ?? 0
    }));
    if (productGrid) renderProducts();
    if (featuredProduct) {
      featuredProduct = products.find((product) => product.id === featuredProduct.id) || featuredProduct;
      updateFeaturedProduct();
    }
    return;
  }
  try {
    const result = await apiRequest("outlet_catalog", { outlet_id: Number(outletId) });
    if (requestId !== outletCatalogRequest) return;
    const stockByProduct = new Map(result.product_stock.map((item) => [item.id, Number(item.stock)]));
    products = products.map((product) => ({
      ...product,
      stock: stockByProduct.get(product.id) ?? 0
    }));
    if (productGrid) renderProducts();
    if (featuredProduct) {
      featuredProduct = products.find((product) => product.id === featuredProduct.id) || featuredProduct;
      updateFeaturedProduct();
    }
  } catch (error) {
    if (requestId === outletCatalogRequest) showToast(error.message);
  }
}

function normalizedProductOptions(options = {}) {
  const allowed = ["normal", "less", "none"];
  return {
    sugar: allowed.includes(options.sugar) ? options.sugar : "normal",
    ice: allowed.includes(options.ice) ? options.ice : "normal"
  };
}

function drinkOptionsText(options) {
  const selected = normalizedProductOptions(options);
  const details = [];
  if (selected.sugar !== "normal") details.push(selected.sugar === "less" ? "less sugar" : "no sugar");
  if (selected.ice !== "normal") details.push(selected.ice === "less" ? "less ice" : "no ice");
  return details.length ? details.join(", ") : "";
}

function loadProductOptions(customerId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`kenangan-kopi-options-${customerId}`) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved)
      .filter(([id, options]) => products.some((product) => product.id === id) &&
        options && typeof options === "object" && !Array.isArray(options))
      .map(([id, options]) => [id, normalizedProductOptions(options)]));
  } catch (error) {
    console.warn("Saved drink preferences could not be read.", error);
    return {};
  }
}

function saveProductOptions() {
  if (!currentCustomer) return;
  try {
    localStorage.setItem(`kenangan-kopi-options-${currentCustomer.id}`, JSON.stringify(productOptions));
  } catch (error) {
    console.warn("Drink preferences could not be saved on this device.", error);
    showToast("Drink preferences could not be saved in this browser.");
  }
}

function orderedCategories() {
  return [...new Set(products.map((product) => product.category))].sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a);
    const bIndex = categoryOrder.indexOf(b);
    if (aIndex < 0 && bIndex < 0) return a.localeCompare(b, "en");
    if (aIndex < 0) return 1;
    if (bIndex < 0) return -1;
    return aIndex - bIndex;
  });
}

function categoryIcon(category) {
  if (/non coffee|little kenangan|oatside|pistachio|choco|milk/i.test(category)) return "milk";
  if (/food|bake|hemat/i.test(category)) return "bread";
  if (/coffee|kopi|toffee|frappe|favorite/i.test(category)) return "coffee";
  return "sparkle";
}

function renderCategories() {
  if (!categoryList) return;
  const categories = orderedCategories();
  categoryList.innerHTML = [
    `<button class="category-chip${activeCategory === "All" ? " active" : ""}" data-category="All" aria-pressed="${String(activeCategory === "All")}">${iconMarkup("sparkle")} All menu</button>`,
    ...categories.map((category) =>
      `<button class="category-chip${activeCategory === category ? " active" : ""}" data-category="${escapeHtml(category)}" aria-pressed="${String(activeCategory === category)}">${iconMarkup(categoryIcon(category))} ${escapeHtml(displayCategory(category))}</button>`
    )
  ].join("");
  updateHeaderFavoritesButton();
  updateCategoryScrollButtons();
}

function updateHeaderFavoritesButton() {
  const button = document.getElementById("header-favorites");
  if (!button) return;
  const favoriteCount = currentCustomer
    ? products.filter((product) => favoriteProductIds.has(product.id)).length
    : 0;
  const isActive = activeCategory === FAVORITES_FILTER;
  button.classList.toggle("active", isActive);
  button.setAttribute("aria-pressed", String(isActive));
  button.setAttribute("aria-label", !currentCustomer
    ? "Sign in to view favorites"
    : isActive ? "Show all menu items" : "Show favorite menu items");
  document.getElementById("header-favorites-count").textContent = String(favoriteCount);
}

function updateCategoryScrollButtons() {
  const maxScroll = categoryList.scrollWidth - categoryList.clientWidth;
  const canScroll = maxScroll > 1;
  categoryScrollPrevious.disabled = !canScroll || categoryList.scrollLeft <= 1;
  categoryScrollNext.disabled = !canScroll || categoryList.scrollLeft >= maxScroll - 1;
}

function scrollCategories(direction) {
  const distance = Math.max(categoryList.clientWidth * 0.75, 180);
  const maxScroll = categoryList.scrollWidth - categoryList.clientWidth;
  const nextPosition = Math.max(0, Math.min(maxScroll, categoryList.scrollLeft + direction * distance));
  categoryList.scrollLeft = nextPosition;
  updateCategoryScrollButtons();
}

function favoriteStorageKey(customerId) {
  return `kopi-kenangan-favorites-customer-${customerId}`;
}

function loadFavoriteProductIds(customer) {
  if (!customer) return new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(favoriteStorageKey(customer.id)) || "[]");
    if (!Array.isArray(saved) || saved.some((id) => typeof id !== "string")) {
      throw new TypeError("Invalid favorites list format.");
    }
    return new Set(saved);
  } catch (error) {
    console.warn("Saved favorites could not be read.", error);
    return new Set();
  }
}

function saveFavoriteProductIds() {
  if (!currentCustomer) return false;
  try {
    localStorage.setItem(favoriteStorageKey(currentCustomer.id), JSON.stringify([...favoriteProductIds]));
    return true;
  } catch (error) {
    console.warn("Favorites could not be saved on this device.", error);
    showToast("Favorites could not be saved in this browser.");
    return false;
  }
}

function toggleFavorite(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  if (!currentCustomer) {
    pendingFavoriteProductId = id;
    openAuth();
    return;
  }
  if (favoriteProductIds.has(id)) favoriteProductIds.delete(id);
  else favoriteProductIds.add(id);
  const saved = saveFavoriteProductIds();
  if (!saved) {
    if (favoriteProductIds.has(id)) favoriteProductIds.delete(id);
    else favoriteProductIds.add(id);
  }
  renderCategories();
  renderProducts();
  if (saved) {
    if (favoriteProductIds.has(id)) showToast(`${product.name} added to favorites`);
    else showToast(`${product.name} removed from favorites`);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function updateAssistantPersonalizationControl() {
  const enabled = Boolean(currentCustomer?.ai_personalization_enabled);
  [assistantPersonalizationToggle, document.getElementById("account-personalization-toggle")]
    .filter(Boolean)
    .forEach((toggle) => {
      toggle.checked = enabled;
      toggle.disabled = !currentCustomer;
    });
  assistantPersonalizationNote.textContent = !currentCustomer
    ? "Your messages help guide this chat. Sign in to also use recent orders and menu choices for suggestions."
    : enabled
      ? "Recent orders and menu choices help tailor suggestions. Turn this off anytime."
      : "Your messages help guide this chat. Turn on to also use recent orders and menu choices for suggestions.";
}

function updateCustomerAccountPage(customer) {
  const signedOut = document.getElementById("customer-account-signed-out");
  const management = document.getElementById("customer-account-management");
  if (!signedOut || !management) return;
  signedOut.hidden = Boolean(customer);
  management.hidden = !customer;
  if (!customer) return;

  const name = customer.full_name || "";
  document.getElementById("customer-account-name").textContent = name;
  document.getElementById("customer-account-email").textContent = customer.email || "";
  document.getElementById("customer-account-name-input").value = name;
  document.getElementById("customer-account-email-input").value = customer.email || "";
  document.getElementById("customer-account-phone-input").value = customer.phone || "";
  document.getElementById("customer-account-address-input").value = customer.address || "";
  document.getElementById("customer-account-tier").textContent = `${customer.membership_tier || "Basic"} member`;
  document.getElementById("customer-account-points").textContent = String(Number(customer.loyalty_points) || 0);
  document.getElementById("customer-account-avatar-initials").textContent = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase("en"))
    .join("");

  const avatar = document.getElementById("customer-account-avatar-image");
  avatar.onerror = () => {
    avatar.hidden = true;
    document.getElementById("customer-account-avatar-initials").hidden = false;
  };
  if (customer.profile_image_url) {
    avatar.src = customer.profile_image_url;
    avatar.hidden = false;
    document.getElementById("customer-account-avatar-initials").hidden = true;
  } else {
    avatar.hidden = true;
    avatar.removeAttribute("src");
    document.getElementById("customer-account-avatar-initials").hidden = false;
  }
}

function setCustomer(customer) {
  smartBundleRequest += 1;
  currentCustomer = customer;
  favoriteProductIds = loadFavoriteProductIds(customer);
  if (!customer && activeCategory === FAVORITES_FILTER) activeCategory = "All";
  menuActivityStorageKey = menuActivityKey(customer);
  const accountAvatarImage = document.getElementById("account-avatar-image");
  const accountAvatarFallback = document.getElementById("account-avatar-fallback");
  accountAvatarImage.onerror = () => {
    accountAvatarImage.hidden = true;
    accountAvatarFallback.hidden = false;
  };
  if (customer?.profile_image_url) {
    accountAvatarFallback.hidden = true;
    accountAvatarImage.hidden = false;
    accountAvatarImage.src = customer.profile_image_url;
  } else {
    accountAvatarImage.hidden = true;
    accountAvatarImage.removeAttribute("src");
    accountAvatarFallback.hidden = false;
  }
  cart = customer ? loadCart(customer.id) : {};
  productOptions = customer ? loadProductOptions(customer.id) : {};
  activeSmartBundle = null;
  smartBundleOffer = null;
  if (smartBundleCard) smartBundleCard.hidden = true;
  checkoutModal.querySelector('[name="bundle_token"]').value = "";
  const promoInput = checkoutModal.querySelector('[name="promo_code"]');
  if (promoInput.value === "SMARTBUNDLE") {
    promoInput.value = "";
  }
  const accountLabel = document.getElementById("account-label");
  const accountButton = document.getElementById("account-button");
  const accountMenu = document.getElementById("account-menu");
  const manageAccountLink = document.getElementById("manage-account-link");
  if (manageAccountLink) manageAccountLink.hidden = !customer;
  if (customer) {
    accountLabel.textContent = customer.full_name.split(/\s+/)[0];
    accountButton.setAttribute("aria-label", `Account: ${customer.full_name}`);
    accountMenu.hidden = true;
    document.getElementById("account-email-label").textContent = customer.email;
    document.getElementById("account-loyalty").textContent =
      `${customer.membership_tier || "Basic"} · ${Number(customer.loyalty_points) || 0} points`;
    document.getElementById("checkout-account-note").textContent =
      `Orders will be saved to ${customer.email}.`;
    document.getElementById("checkout-form").elements.email.value = customer.email;
    document.getElementById("checkout-form").elements.name.value = customer.full_name;
    document.getElementById("checkout-form").elements.phone.value = customer.phone || "";
    document.getElementById("checkout-form").elements.address.value = customer.address || "";
  } else {
    accountLabel.textContent = "Sign in";
    accountButton.setAttribute("aria-label", "Sign in or create an account");
    accountMenu.hidden = true;
    document.getElementById("account-email-label").textContent = "Customer account";
    document.getElementById("account-loyalty").textContent = "Sign in to view your points";
    const checkoutForm = document.getElementById("checkout-form");
    const selectedOutletId = checkoutForm.elements.outlet_id.value;
    checkoutForm.reset();
    checkoutForm.elements.outlet_id.value = selectedOutletId;
    updateCheckoutNoteCount();
    document.getElementById("checkout-account-note").textContent =
      "Sign in to continue checkout.";
  }
  if (categoryList) renderCategories();
  if (productGrid) renderProducts();
  updateCustomerAccountPage(customer);
  updateAssistantPersonalizationControl();
  loadAssistantHistory(customer);
  renderCart();
}

function menuActivityKey(customer) {
  return `kenangan-kopi-menu-activity-v1-${customer ? `customer-${customer.id}` : "guest"}`;
}

function recordMenuActivity(productId) {
  if (!currentCustomer?.ai_personalization_enabled || typeof productId !== "string") return;
  try {
    const saved = JSON.parse(localStorage.getItem(menuActivityStorageKey) || "{}");
    const activity = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    const count = Number(activity[productId]);
    activity[productId] = Math.min(50, (Number.isInteger(count) && count > 0 ? count : 0) + 1);
    const ranked = Object.entries(activity)
      .filter(([, value]) => Number.isInteger(value) && value > 0)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 12);
    localStorage.setItem(menuActivityStorageKey, JSON.stringify(Object.fromEntries(ranked)));
  } catch (error) {
    console.warn("Menu activity could not be saved in this browser.", error);
  }
}

function getMenuActivityForSuggestions() {
  if (!currentCustomer?.ai_personalization_enabled) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(menuActivityStorageKey) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved)
        .filter(([id, count]) => products.some((product) => product.id === id) &&
          Number.isInteger(count) && count > 0 && count <= 50)
        .sort((left, right) => right[1] - left[1])
        .slice(0, 8)
    );
  } catch (error) {
    console.warn("Menu activity could not be read in this browser.", error);
    return {};
  }
}

function updateCheckoutNoteCount() {
  checkoutNoteCount.textContent = `${checkoutCustomerNote.value.length}/500`;
}

checkoutCustomerNote.addEventListener("input", updateCheckoutNoteCount);

function openAuth(pendingProductId = null, defaultTab = "login") {
  pendingAddProductId = pendingProductId;
  setAuthTab(defaultTab);
  const modal = document.getElementById("auth-modal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("overlay-open");
  const form = defaultTab === "register" ? document.getElementById("register-form") : document.getElementById("login-form");
  form.querySelector("input").focus();
}

function closeAuth() {
  const modal = document.getElementById("auth-modal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  pendingAddProductId = null;
  pendingAddQuantity = 1;
  pendingFavoriteProductId = null;
  pendingFavoritesView = false;
  setOverlayState();
}

function setAuthTab(tab) {
  const isLogin = tab === "login";
  otpLoginPending = false;
  registerOtpPending = false;
  document.getElementById("login-tab").classList.toggle("active", isLogin);
  document.getElementById("register-tab").classList.toggle("active", !isLogin);
  document.getElementById("login-tab").setAttribute("aria-selected", String(isLogin));
  document.getElementById("register-tab").setAttribute("aria-selected", String(!isLogin));
  document.getElementById("login-form").hidden = !isLogin;
  document.getElementById("otp-login-form").hidden = true;
  document.getElementById("register-form").hidden = isLogin;
  document.getElementById("login-otp-code-field").hidden = true;
  document.getElementById("login-otp-code-field").querySelector("input").required = false;
  document.getElementById("register-otp-code-field").hidden = true;
  document.getElementById("register-otp-code-field").querySelector("input").required = false;
  document.getElementById("otp-login-form").reset();
  document.getElementById("register-form").reset();
  document.getElementById("register-submit").textContent = otpConfigured
    ? "Send OTP"
    : "Create account with password";
  document.getElementById("otp-login-submit").textContent = "Send OTP";
}

function afterAuthentication(customer, message) {
  const productId = pendingAddProductId;
  const quantity = pendingAddQuantity;
  const favoriteId = pendingFavoriteProductId;
  const showFavorites = pendingFavoritesView;
  pendingAddProductId = null;
  pendingAddQuantity = 1;
  pendingFavoriteProductId = null;
  pendingFavoritesView = false;
  setCustomer(customer);
  closeAuth();
  showToast(message);
  void refreshSmartBundle();
  if (productId) addProductToCart(productId, quantity);
  if (favoriteId) toggleFavorite(favoriteId);
  if (showFavorites) {
    activeCategory = FAVORITES_FILTER;
    renderCategories();
    renderProducts();
  }
}

function addProductToCart(id, quantity = 1) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const safeQuantity = Math.max(1, Math.min(99, Number.parseInt(quantity, 10) || 1));
  if (Number(product.stock) < 1) {
    showToast("This item is out of stock at the selected outlet.");
    return;
  }
  if (!currentCustomer) {
    pendingAddQuantity = safeQuantity;
    openAuth(id);
    return;
  }
  cart[product.id] = Math.min(99, (cart[product.id] || 0) + safeQuantity);
  saveCart();
  renderCart();
  showToast(`${product.name} added to cart`);
}

function loadCart(customerId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`kenangan-kopi-cart-${customerId}`) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).reduce((items, [savedId, quantity]) => {
      const id = products.some((product) => product.id === savedId)
        ? savedId
        : legacyCartProducts[savedId];
      if (id && products.some((product) => product.id === id) &&
        Number.isInteger(quantity) && quantity > 0 && quantity <= 99) {
        items.push([id, quantity]);
      }
      return items;
    }, []));
  } catch (error) {
    console.warn("Saved cart could not be read.", error);
    return {};
  }
}

function saveCart() {
  if (!currentCustomer) return;
  try {
    localStorage.setItem(`kenangan-kopi-cart-${currentCustomer.id}`, JSON.stringify(cart));
  } catch (error) {
    console.warn("Cart could not be saved on this device.", error);
    showToast("Cart could not be saved in this browser.");
  }
}

async function apiRequest(action, data = null) {
  const options = { credentials: "same-origin" };
  if (data !== null) {
    options.method = "POST";
    options.headers = { "Content-Type": "application/json", "X-CSRF-Token": csrfToken };
    options.body = JSON.stringify(data);
  }
  const response = await fetch(`api.php?action=${encodeURIComponent(action)}`, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The request could not be processed.");
  return result;
}

async function configureGoogleSignIn(clientId) {
  if (!clientId) return;
  const area = document.getElementById("google-signin-area");
  const errorElement = document.getElementById("google-signin-error");
  area.hidden = false;
  try {
    if (!window.google?.accounts?.id) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("Google sign-in could not be loaded. Please try again later."));
        document.head.append(script);
      });
    }
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        if (typeof credential !== "string" || credential === "") {
          errorElement.textContent = "Google sign-in could not be verified. Please try again.";
          return;
        }
        area.setAttribute("aria-busy", "true");
        errorElement.textContent = "";
        try {
          const result = await apiRequest("google_login", { credential });
          csrfToken = result.csrf;
          afterAuthentication(result.customer, result.message);
        } catch (error) {
          errorElement.textContent = error.message;
        } finally {
          area.removeAttribute("aria-busy");
        }
      }
    });
    const buttonContainer = document.getElementById("google-signin-button");
    const buttonWidth = Math.max(120, Math.min(380, buttonContainer.clientWidth || 320));
    window.google.accounts.id.renderButton(buttonContainer, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      locale: "en",
      width: buttonWidth
    });
  } catch (error) {
    errorElement.textContent = error.message;
  }
}

function populateCheckoutOutlets(selectedId = "") {
  const select = checkoutModal.querySelector('[name="outlet_id"]');
  const submitButton = checkoutModal.querySelector('[type="submit"]');
  const note = document.getElementById("outlet-selection-note");
  const isLocatedOutlet = (outlet) =>
    outlet.latitude !== null && outlet.longitude !== null &&
    outlet.latitude !== "" && outlet.longitude !== "" &&
    Number.isFinite(Number(outlet.latitude)) && Number.isFinite(Number(outlet.longitude));
  if (outlets.length === 0) {
    select.replaceChildren(new Option("No active outlets", ""));
    select.disabled = true;
    select.required = false;
    submitButton.disabled = true;
    note.textContent = "Ordering is unavailable. An admin must add an outlet and menu inventory first.";
    return;
  }
  select.replaceChildren(new Option("Select an outlet", ""));
  outlets.forEach((outlet) => {
    const label = isLocatedOutlet(outlet)
      ? `${outlet.name} · ${outlet.address}`
      : `${outlet.name} · lokasi online`;
    select.add(new Option(label, String(outlet.id)));
  });
  select.disabled = false;
  select.required = true;
  submitButton.disabled = false;
  const isAvailableOutlet = (id) => outlets.some((outlet) => String(outlet.id) === id);
  const storedId = localStorage.getItem("kenangan-kopi-outlet");
  const preferredId = [selectedId, storedId].find(isAvailableOutlet) ||
    (outlets.length === 1 ? String(outlets[0].id) : "");
  select.value = preferredId;
  updateOutletSelectionNote();
  if (preferredId) localStorage.setItem("kenangan-kopi-outlet", preferredId);
}

function updateOutletSelectionNote() {
  const select = checkoutModal.querySelector('[name="outlet_id"]');
  const outlet = outlets.find((item) => String(item.id) === select.value);
  const note = document.getElementById("outlet-selection-note");
  if (!outlet) {
    note.textContent = "Select an outlet to check inventory availability.";
    return;
  }
  note.textContent = `Your order will be sent to ${outlet.name}. Stock will be checked again at checkout.`;
}

function requestNearestOutlet() {
  const locatedOutlets = outlets.filter((outlet) =>
    outlet.latitude !== null && outlet.longitude !== null &&
    outlet.latitude !== "" && outlet.longitude !== "" &&
    Number.isFinite(Number(outlet.latitude)) && Number.isFinite(Number(outlet.longitude))
  );
  if (locatedOutlets.length === 0) {
    showToast("No outlets have physical coordinates. Select an available outlet manually.");
    return;
  }
  if (!navigator.geolocation) {
    showToast("This browser does not support device location.");
    return;
  }
  const button = document.getElementById("find-nearest-outlet");
  button.disabled = true;
  navigator.geolocation.getCurrentPosition((position) => {
    const { latitude, longitude } = position.coords;
    const distance = (outlet) => {
      const radians = (degrees) => degrees * Math.PI / 180;
      const latDiff = radians(Number(outlet.latitude) - latitude);
      const lonDiff = radians(Number(outlet.longitude) - longitude);
      const value = Math.sin(latDiff / 2) ** 2 +
        Math.cos(radians(latitude)) * Math.cos(radians(Number(outlet.latitude))) *
        Math.sin(lonDiff / 2) ** 2;
      return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
    };
    const nearest = [...locatedOutlets].sort((a, b) => distance(a) - distance(b))[0];
    if (nearest) {
      const select = checkoutModal.querySelector('[name="outlet_id"]');
      select.value = String(nearest.id);
      localStorage.setItem("kenangan-kopi-outlet", String(nearest.id));
      updateOutletSelectionNote();
      showToast(`Nearest outlet: ${nearest.name} · ${distance(nearest).toFixed(1)} km`);
    }
    button.disabled = false;
  }, (error) => {
    button.disabled = false;
    const messages = {
      1: "Location permission was denied. You can still select an outlet manually.",
      2: "Device location could not be found. Try selecting an outlet manually.",
      3: "The location request timed out. Please try again."
    };
    showToast(messages[error.code] || "Device location could not be read.");
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
}

async function initializeStore() {
  const status = document.getElementById("backend-status");
  try {
    const result = await apiRequest("bootstrap");
    if (!Array.isArray(result.products) || result.products.length === 0) {
      throw new Error("The catalog is unavailable. Import database/sql/schema.sql into the database.");
    }
    products = result.products.map((product) => ({
      ...product,
      price: Number(product.price),
      rating: product.rating == null ? "" : String(product.rating)
    }));
    aggregateProductStock = new Map(products.map((product) => [product.id, Number(product.stock)]));
    outlets = Array.isArray(result.outlets) ? result.outlets : [];
    otpConfigured = Boolean(result.otp_configured);
    void configureGoogleSignIn(result.google_client_id || "");
    document.getElementById("register-submit").textContent = otpConfigured
      ? "Send OTP"
      : "Create account with password";
    pushPublicKey = typeof result.push_public_key === "string" ? result.push_public_key : "";
    csrfToken = result.csrf;
    populateCheckoutOutlets();
    const favorites = featuredMenuProducts();
    if (!favorites.some((product) => product.id === featuredProduct?.id)) {
      featuredProduct = favorites.find((product) => product.name.toLocaleLowerCase("en") === "kopi kenangan mantan") || favorites[0];
    }
    if (activeCategory !== "All" && activeCategory !== FAVORITES_FILTER &&
      !products.some((product) => product.category === activeCategory)) {
      activeCategory = "All";
    }
    if (categoryList) renderCategories();
    if (document.getElementById("featured-cups")) {
      renderFeaturedCups();
      updateFeaturedProduct();
    }
    const selectedOutletId = checkoutModal.querySelector('[name="outlet_id"]').value;
    if (selectedOutletId) await updateCatalogForOutlet(selectedOutletId);
    status.textContent = "Store connected";
    apiAvailable = true;
    setCustomer(result.customer);
    await refreshSmartBundle();
    document.getElementById("login-otp-toggle").hidden = !result.otp_configured;
    document.getElementById("enable-order-notifications").hidden = !result.push_configured;
    const assistantStatus = document.getElementById("assistant-mode-label");
    const assistantOnline = result.assistant_mode === "external";
    assistantStatus.textContent = assistantOnline ? "Here for your coffee moments" : "Chat is unavailable right now";
    assistantStatus.classList.toggle("assistant-online", assistantOnline);
    const onlinePaymentOption = checkoutModal.querySelector('[name="payment"] option[value="midtrans_snap"]');
    if (onlinePaymentOption) {
      onlinePaymentOption.disabled = !result.midtrans_configured;
      if (!result.midtrans_configured) {
        onlinePaymentOption.textContent = "QRIS · E-wallet · Bank transfer/VA (configure Midtrans Server Key)";
      }
    }

    status.hidden = !result.midtrans_configured;
    if (result.midtrans_configured) {
      status.textContent = "Secure payments via Midtrans are available";
    }
    if (productGrid) renderProducts();
    renderCart();
  } catch (error) {
    status.hidden = false;
    status.textContent = "Could not load the database catalog";
    const assistantStatus = document.getElementById("assistant-mode-label");
    assistantStatus.textContent = "Connect to the store to get started";
    assistantStatus.classList.remove("assistant-online");
    if (productGrid) {
      renderProducts();
      emptyState.querySelector("h3").textContent = "Menu could not be loaded";
      emptyState.querySelector("p").textContent = "Make sure Apache, MySQL, and the database connection are active, then reload the page.";
    }
    console.error("Could not load the store from the server:", error);
  }
}

function renderProducts() {
  if (!productGrid || !searchInput || !menuCount || !emptyState) return;
  const query = searchInput.value.trim().toLocaleLowerCase("en");
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All" ||
      (activeCategory === FAVORITES_FILTER
        ? favoriteProductIds.has(product.id)
        : product.category === activeCategory);
    const matchesSearch = `${product.name} ${product.description} ${product.category}`
      .toLocaleLowerCase("en").includes(query);
    return matchesCategory && matchesSearch;
  });

  menuCount.textContent = `Showing ${visibleProducts.length} menu items`;
  emptyState.hidden = visibleProducts.length !== 0;
  emptyState.querySelector("h3").textContent = activeCategory === FAVORITES_FILTER
    ? "No favorite items yet"
    : "No matches found";
  emptyState.querySelector("p").textContent = activeCategory === FAVORITES_FILTER
    ? "Tap the heart on a menu item to save it here."
    : "Try another search term or category.";
  const categories = orderedCategories().map((name, index) => ({
    name,
    id: `category-${index + 1}`,
    title: displayCategory(name),
    intro: `${displayCategory(name)} selections to make your day a little better.`,
    icon: categoryIcon(name)
  }));
  productGrid.innerHTML = categories.map((category, index) => {
    const items = visibleProducts.filter((product) => product.category === category.name);
    if (items.length === 0) return "";
    return `
      <section class="menu-category-section" id="menu-${category.id}" aria-labelledby="menu-heading-${category.id}">
        <div class="category-section-heading">
          <span class="category-section-icon" aria-hidden="true">${iconMarkup(category.icon)}</span>
          <div>
            <span class="category-section-kicker">SECTION 0${index + 1} · ${escapeHtml(displayCategory(category.name).toUpperCase())}</span>
            <h3 id="menu-heading-${category.id}">${escapeHtml(category.title)}</h3>
            <p>${escapeHtml(category.intro)}</p>
          </div>
          <span class="category-section-count">${String(items.length).padStart(2, "0")} items</span>
        </div>
        <div class="product-grid">${items.map((product) => `
          <article class="product-card">
            <div class="product-image-wrap">
              <img class="product-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
              <span class="product-image-fallback" aria-hidden="true">${iconMarkup("coffee")}</span>
              ${product.badge ? `<span class="product-tag">${escapeHtml(displayBadge(product.badge))}</span>` : ""}
              <button class="product-favorite${currentCustomer && favoriteProductIds.has(product.id) ? " is-favorite" : ""}"
                type="button" data-favorite="${escapeHtml(product.id)}"
                aria-pressed="${String(Boolean(currentCustomer && favoriteProductIds.has(product.id)))}"
                aria-label="${currentCustomer
                  ? `${favoriteProductIds.has(product.id) ? "Remove" : "Add"} ${escapeHtml(product.name)} ${favoriteProductIds.has(product.id) ? "from" : "to"} favorites`
                  : `Sign in to add ${escapeHtml(product.name)} to favorites`}"
                title="${currentCustomer ? "Toggle favorite" : "Sign in to add favorites"}">
                ${iconMarkup("heart")}
              </button>
              <span class="product-image-caption">${escapeHtml(displayCategory(category.name))}</span>
            </div>
            <div class="product-info">
              <div class="product-name-row">
                <h4 class="product-name">${escapeHtml(product.name)}</h4>
                <span class="product-rating">${Number(product.stock) < 1
                  ? "Out of stock at this outlet"
                  : product.rating
                  ? `${iconMarkup("star")} ${escapeHtml(product.rating)}`
                  : "Official menu item"}</span>
              </div>
              <p class="product-description">${escapeHtml(product.description)}</p>
              <div class="product-bottom">
                <span class="product-price">${formatRupiah(product.price)}</span>
                <button class="add-button" data-add="${escapeHtml(product.id)}" aria-label="${Number(product.stock) < 1 ? `${escapeHtml(product.name)} is out of stock` : `Add ${escapeHtml(product.name)} to cart`}"${Number(product.stock) < 1 ? " disabled" : ""}>${iconMarkup("plus")}</button>
              </div>
            </div>
          </article>
        `).join("")}</div>
      </section>
    `;
  }).join("");
}

function featuredMenuProducts() {
  const favorites = products.filter((product) => product.category === "Favorite").slice(0, 3);
  if (favorites.length >= 3) return favorites;
  return products.filter((product) => /coffee|kopi/i.test(product.category)).slice(0, 3);
}

function renderFeaturedCups() {
  document.getElementById("featured-cups").innerHTML = featuredMenuProducts().map((product, index) => `
    <button class="featured-cup-card featured-cup-card--${["center", "left", "right"][index]}"
      type="button" data-featured-id="${escapeHtml(product.id)}"
      aria-pressed="${String(product.id === featuredProduct?.id)}"
      aria-label="Select ${escapeHtml(product.name)}, ${formatRupiah(product.price)}">
      <span class="featured-cup-art"><img src="${escapeHtml(product.image)}" alt="" draggable="false"><span class="product-image-fallback" aria-hidden="true">${iconMarkup("coffee")}</span></span>
      <span class="featured-cup-name">${escapeHtml(product.name)}</span>
      <span class="featured-cup-price">${formatRupiah(product.price)}</span>
    </button>
  `).join("");
}

function updateFeaturedProduct() {
  if (!featuredProduct || !document.getElementById("featured-name")) return;
  const description = featuredProduct.description;
  document.getElementById("featured-name").textContent = featuredProduct.name;
  document.getElementById("featured-description").textContent = description;
  const featuredAdd = document.getElementById("featured-add");
  featuredAdd.disabled = Number(featuredProduct.stock) < 1;
  featuredAdd.setAttribute("aria-label", Number(featuredProduct.stock) < 1
    ? `${featuredProduct.name} is out of stock at the selected outlet`
    : `Order ${featuredProduct.name} now`);
  const hasFeaturedRating = Boolean(featuredProduct.rating);
  document.querySelector(".hero-rating .rating-stars").hidden = !hasFeaturedRating;
  document.getElementById("featured-rating").textContent = hasFeaturedRating ? featuredProduct.rating : "";
  document.querySelector(".hero-rating > span:last-child").textContent =
    hasFeaturedRating ? "Customer favorite" : "Official menu item";
  const favorites = featuredMenuProducts();
  const selectedIndex = Math.max(0, favorites.findIndex((product) => product.id === featuredProduct.id));
  document.querySelectorAll("#featured-cups [data-featured-id]").forEach((button) => {
    const selected = button.dataset.featuredId === featuredProduct.id;
    button.classList.toggle("is-selected", selected);
    const index = favorites.findIndex((product) => product.id === button.dataset.featuredId);
    const position = index === selectedIndex
      ? "center"
      : index === (selectedIndex + favorites.length - 1) % favorites.length
        ? "left"
        : "right";
    button.classList.remove("featured-cup-card--center", "featured-cup-card--left", "featured-cup-card--right");
    button.classList.add(`featured-cup-card--${position}`);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function selectFeaturedProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  featuredProduct = product;
  updateFeaturedProduct();
}

function advanceFeaturedProduct() {
  const favorites = featuredMenuProducts();
  if (favorites.length < 2) return;
  const index = favorites.findIndex((product) => product.id === featuredProduct?.id);
  selectFeaturedProduct(favorites[(index + 1) % favorites.length].id);
}

function reverseFeaturedProduct() {
  const favorites = featuredMenuProducts();
  if (favorites.length < 2) return;
  const index = favorites.findIndex((product) => product.id === featuredProduct?.id);
  selectFeaturedProduct(favorites[(index - 1 + favorites.length) % favorites.length].id);
}

function startFeaturedRotation() {
  if (featuredRotationTimer) window.clearInterval(featuredRotationTimer);
  if (!featuredCups) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  featuredRotationTimer = window.setInterval(() => {
    if (Date.now() >= pauseFeaturedRotationUntil &&
      !featuredCups.querySelector(":focus-visible")) {
      advanceFeaturedProduct();
    }
  }, 3600);
}

function cartQuantity() {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

function cartTotal() {
  return products.reduce((total, product) => total + product.price * (cart[product.id] || 0), 0);
}

function productSupportsDrinkOptions(product) {
  return !/(food|makanan|roti|bread|snack|pastry|dessert|camilan)/i.test(product.category || "");
}

function renderCart() {
  const items = products.filter((product) => cart[product.id]);
  const count = cartQuantity();
  document.getElementById("cart-count").textContent = count;
  document.getElementById("drawer-item-count").textContent = `(${count})`;
  document.getElementById("cart-empty").hidden = items.length !== 0;
  document.getElementById("cart-summary").hidden = items.length === 0;
  document.getElementById("cart-subtotal").textContent = formatRupiah(cartTotal());
  document.getElementById("checkout-total").textContent = formatRupiah(cartTotal());
  document.getElementById("cart-items").innerHTML = items.map((product) => `
    <article class="cart-line">
      <span class="cart-line-image"><img class="cart-product-image" src="${escapeHtml(product.image)}" alt=""><span class="product-image-fallback" aria-hidden="true">${iconMarkup("coffee")}</span></span>
      <div class="cart-line-info">
        <div class="cart-line-heading">
          <h3>${escapeHtml(product.name)}</h3>
          <button class="cart-line-remove" type="button" data-remove-item="${escapeHtml(product.id)}" aria-label="Remove ${escapeHtml(product.name)} from cart" title="Remove from cart">${iconMarkup("trash")}</button>
        </div>
        <p>${formatRupiah(product.price)}</p>
        ${productSupportsDrinkOptions(product) ? `
          <div class="cart-drink-options">
            <label>Sugar
            <select data-product-option="${escapeHtml(product.id)}" data-option="sugar" aria-label="Sugar preference for ${escapeHtml(product.name)}">
                <option value="normal"${(productOptions[product.id]?.sugar || "normal") === "normal" ? " selected" : ""}>Normal</option>
                <option value="less"${productOptions[product.id]?.sugar === "less" ? " selected" : ""}>Less</option>
                <option value="none"${productOptions[product.id]?.sugar === "none" ? " selected" : ""}>None</option>
              </select>
            </label>
            <label>Ice
              <select data-product-option="${escapeHtml(product.id)}" data-option="ice" aria-label="Ice preference for ${escapeHtml(product.name)}">
                <option value="normal"${(productOptions[product.id]?.ice || "normal") === "normal" ? " selected" : ""}>Normal</option>
                <option value="less"${productOptions[product.id]?.ice === "less" ? " selected" : ""}>Less</option>
                <option value="none"${productOptions[product.id]?.ice === "none" ? " selected" : ""}>None</option>
              </select>
            </label>
          </div>
        ` : ""}
        <div class="quantity-control">
          <button data-quantity="${escapeHtml(product.id)}" data-change="-1" aria-label="Remove one ${escapeHtml(product.name)}">${iconMarkup("minus")}</button>
          <span>${cart[product.id]}</span>
          <button data-quantity="${escapeHtml(product.id)}" data-change="1" aria-label="Add one ${escapeHtml(product.name)}">${iconMarkup("plus")}</button>
        </div>
      </div>
      <span class="cart-line-total">${formatRupiah(product.price * cart[product.id])}</span>
    </article>
  `).join("");
  renderCheckoutSummary();
  updateCheckoutEstimate();
}

function smartBundleCartIsValid() {
  if (!activeSmartBundle) return false;
  return Object.entries(activeSmartBundle.requiredItems)
    .every(([id, quantity]) => Number(cart[id] || 0) >= quantity);
}

function clearAppliedSmartBundle() {
  activeSmartBundle = null;
  checkoutModal.querySelector('[name="bundle_token"]').value = "";
  updateCheckoutEstimate();
}

async function refreshSmartBundle() {
  if (!smartBundleCard) return;
  const requestId = ++smartBundleRequest;
  smartBundleCard.hidden = true;
  smartBundleOffer = null;
  if (!currentCustomer || !apiAvailable) return;
  const outletId = Number(checkoutModal.querySelector('[name="outlet_id"]').value);
  if (!outletId) return;
  try {
    const result = await apiRequest("smart_bundle", { outlet_id: outletId });
    if (requestId !== smartBundleRequest || currentCustomer === null) return;
    if (!result.eligible) return;
    smartBundleOffer = result;
    const optionLabel = (options) => {
      const selected = normalizedProductOptions(options);
      const details = [];
      if (selected.sugar !== "normal") details.push(selected.sugar === "less" ? "less sugar" : "no sugar");
      if (selected.ice !== "normal") details.push(selected.ice === "less" ? "less ice" : "no ice");
      return details.length ? ` · ${details.join(", ")}` : "";
    };
    const list = [
      ...result.items.map((item) =>
        `<li>${item.quantity}× ${escapeHtml(item.name)}${escapeHtml(optionLabel(item.options))}</li>`
      ),
      `<li>1× ${escapeHtml(result.paired_product.name)}</li>`
    ];
    document.getElementById("smart-bundle-items").innerHTML = list.join("");
    document.getElementById("smart-bundle-pairing").textContent =
      `${result.paired_product.name} makes a lovely match for your usual order.`;
    document.getElementById("smart-bundle-savings").textContent = `Save ${formatRupiah(result.discount)}`;
    document.getElementById("smart-bundle-timing").textContent = result.offer_reason === "off_peak"
      ? "A special offer from 2:00–4:00 PM"
      : "It's been a while. Here's a special offer for you.";
    smartBundleCard.hidden = false;
  } catch (error) {
    if (requestId === smartBundleRequest) {
      console.warn("Bundle offer could not be loaded.", error);
    }
  }
}

function applySmartBundle() {
  if (!currentCustomer) {
    openAuth();
    return;
  }
  if (!smartBundleOffer || smartBundleOffer.expires_at <= Math.floor(Date.now() / 1000)) {
    showToast("This bundle offer is no longer available. Reload the homepage.");
    void refreshSmartBundle();
    return;
  }
  if (Number(checkoutModal.querySelector('[name="outlet_id"]').value) !== Number(smartBundleOffer.outlet_id)) {
    showToast("The outlet has changed. Reload the bundle offer to check inventory.");
    void refreshSmartBundle();
    return;
  }
  const requiredItems = {};
  const nextCart = {};
  for (const item of smartBundleOffer.items) {
    const product = products.find((candidate) => candidate.id === item.id);
    if (!product || Number(product.stock) < item.quantity) {
      showToast(`${item.name} is no longer available in the required quantity.`);
      void refreshSmartBundle();
      return;
    }
    nextCart[item.id] = item.quantity;
    requiredItems[item.id] = item.quantity;
    productOptions[item.id] = normalizedProductOptions(item.options);
  }
  const pairedProduct = products.find((product) => product.id === smartBundleOffer.paired_product.id);
  if (!pairedProduct || Number(pairedProduct.stock) < 1) {
    showToast("The bundle pairing is out of stock at this outlet.");
    void refreshSmartBundle();
    return;
  }
  nextCart[pairedProduct.id] = 1;
  requiredItems[pairedProduct.id] = 1;
  productOptions[pairedProduct.id] = normalizedProductOptions(productOptions[pairedProduct.id]);
  cart = nextCart;
  activeSmartBundle = {
    token: smartBundleOffer.token,
    discount: Number(smartBundleOffer.discount),
    requiredItems
  };
  checkoutModal.querySelector('[name="bundle_token"]').value = activeSmartBundle.token;
  checkoutModal.querySelector('[name="promo_code"]').value = "";
  saveCart();
  saveProductOptions();
  renderCart();
  closeCart();
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  setOverlayState();
  updateCheckoutEstimate();
  checkoutModal.querySelector('[name="delivery"]').focus();
}

function updateCheckoutEstimate() {
  const delivery = checkoutModal.querySelector('[name="delivery"]').value;
  const fee = delivery === "same_day" ? 15000 : delivery === "pickup" ? 0 : 8000;
  const promoCode = checkoutModal.querySelector('[name="promo_code"]').value.trim().toUpperCase();
  const isSmartBundle = Boolean(activeSmartBundle) && smartBundleCartIsValid();
  const promoMatches = promoCode === "" || promoCode === "KENANGAN15";
  const discount = isSmartBundle
    ? activeSmartBundle.discount
    : currentCustomer?.promo_available !== false && promoMatches && cartTotal() >= 30000
    ? Math.min(15000, cartTotal())
    : 0;
  document.getElementById("checkout-discount-label").textContent = isSmartBundle ? "Bundle deal" : "Discount";
  document.getElementById("checkout-subtotal").textContent = formatRupiah(cartTotal());
  document.getElementById("checkout-shipping").textContent = formatRupiah(fee);
  document.getElementById("checkout-discount").textContent = `−${formatRupiah(discount)}`;
  document.getElementById("checkout-discount-row").hidden = discount === 0;
  document.getElementById("checkout-total").textContent = formatRupiah(cartTotal() + fee - discount);
}

function renderCheckoutSummary() {
  const summary = document.getElementById("checkout-summary-items");
  if (!summary) return;
  const items = products.filter((product) => cart[product.id]);
  if (items.length === 0) {
    summary.innerHTML = '<p class="checkout-summary-empty">Your cart is waiting for something lovely.</p>';
    return;
  }
  summary.innerHTML = items.map((product) => {
    const quantity = cart[product.id];
    const options = drinkOptionsText(productOptions[product.id]);
    return `
      <article class="checkout-summary-item">
        <img src="${escapeHtml(product.image)}" alt="">
        <div class="checkout-summary-item-copy">
          <strong>${escapeHtml(product.name)}</strong>
          <small>${quantity} × ${formatRupiah(product.price)}${options ? ` · ${escapeHtml(options)}` : ""}</small>
        </div>
        <span>${formatRupiah(product.price * quantity)}</span>
      </article>
    `;
  }).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function setOverlayState() {
  const isOpen = cartDrawer.classList.contains("open") ||
    checkoutModal.classList.contains("open") ||
    confirmationModal.classList.contains("open") ||
    document.getElementById("auth-modal").classList.contains("open");
  document.body.classList.toggle("overlay-open", isOpen);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.classList.add("open");
  setOverlayState();
  document.getElementById("close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.classList.remove("open");
  setOverlayState();
}

function closeCheckout() {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  setOverlayState();
}

function closeConfirmation() {
  confirmationModal.classList.remove("open");
  confirmationModal.setAttribute("aria-hidden", "true");
  setOverlayState();
}

categoryList?.addEventListener("click", (event) => {
  if (Date.now() < ignoreCategoryClickUntil) {
    event.preventDefault();
    return;
  }
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  updateHeaderFavoritesButton();
  categoryList.querySelectorAll(".category-chip").forEach((chip) => {
    chip.classList.toggle("active", chip === button);
    chip.setAttribute("aria-pressed", String(chip === button));
  });
  renderProducts();
});
document.getElementById("header-favorites")?.addEventListener("click", () => {
  if (!currentCustomer) {
    pendingFavoritesView = true;
    openAuth();
    return;
  }
  activeCategory = activeCategory === FAVORITES_FILTER ? "All" : FAVORITES_FILTER;
  renderCategories();
  renderProducts();
});
categoryList?.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  categoryDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startScrollLeft: categoryList.scrollLeft,
    moved: false
  };
});
window.addEventListener("pointermove", (event) => {
  if (!categoryDrag || categoryDrag.pointerId !== event.pointerId) return;
  const distance = event.clientX - categoryDrag.startX;
  if (Math.abs(distance) > 5) categoryDrag.moved = true;
  if (!categoryDrag.moved) return;
  categoryList.classList.add("is-dragging");
  categoryList.scrollLeft = categoryDrag.startScrollLeft - distance;
  event.preventDefault();
});
window.addEventListener("pointerup", (event) => {
  if (!categoryDrag || categoryDrag.pointerId !== event.pointerId) return;
  if (categoryDrag.moved) ignoreCategoryClickUntil = Date.now() + 300;
  categoryDrag = null;
  categoryList.classList.remove("is-dragging");
});
window.addEventListener("pointercancel", (event) => {
  if (!categoryDrag || categoryDrag.pointerId !== event.pointerId) return;
  categoryDrag = null;
  categoryList.classList.remove("is-dragging");
});

function addFeaturedProduct() {
  if (!featuredProduct) return;
  recordMenuActivity(featuredProduct.id);
  addProductToCart(featuredProduct.id);
}
document.getElementById("featured-add")?.addEventListener("click", addFeaturedProduct);
const featuredCups = document.getElementById("featured-cups");
function handleProductImageFailure(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const wrapper = image.closest(".product-image-wrap, .featured-cup-art, .cart-line-image");
  if (!wrapper) return;
  wrapper.classList.add("image-unavailable");
  image.hidden = true;
}
productGrid?.addEventListener("error", handleProductImageFailure, true);
featuredCups?.addEventListener("error", handleProductImageFailure, true);
document.getElementById("cart-items").addEventListener("error", handleProductImageFailure, true);
featuredCups?.addEventListener("click", (event) => {
  if (Date.now() < ignoreFeaturedClickUntil) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const button = event.target.closest("[data-featured-id]");
  if (!button) return;
  recordMenuActivity(button.dataset.featuredId);
  selectFeaturedProduct(button.dataset.featuredId);
  pauseFeaturedRotationUntil = Date.now() + 7000;
});
featuredCups?.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  featuredSwipeStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  featuredCups.classList.add("is-dragging");
});
window.addEventListener("pointerup", (event) => {
  if (!featuredSwipeStart || featuredSwipeStart.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - featuredSwipeStart.x;
  const deltaY = event.clientY - featuredSwipeStart.y;
  featuredSwipeStart = null;
  featuredCups.classList.remove("is-dragging");
  if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
  if (deltaX < 0) advanceFeaturedProduct();
  else reverseFeaturedProduct();
  ignoreFeaturedClickUntil = Date.now() + 500;
  pauseFeaturedRotationUntil = Date.now() + 7000;
});
window.addEventListener("pointercancel", (event) => {
  if (!featuredSwipeStart || featuredSwipeStart.pointerId !== event.pointerId) return;
  featuredSwipeStart = null;
  featuredCups.classList.remove("is-dragging");
});
featuredCups?.addEventListener("focusin", () => {
  pauseFeaturedRotationUntil = Date.now() + 7000;
});
featuredCups?.addEventListener("keydown", (event) => {
  if (!event.target.closest("[data-featured-id]")) return;
  if (event.key === "ArrowLeft") reverseFeaturedProduct();
  else if (event.key === "ArrowRight") advanceFeaturedProduct();
  else return;
  event.preventDefault();
  pauseFeaturedRotationUntil = Date.now() + 7000;
});

searchInput?.addEventListener("input", renderProducts);

productGrid?.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favorite);
    return;
  }
  const button = event.target.closest("[data-add]");
  if (!button) return;
  recordMenuActivity(button.dataset.add);
  addProductToCart(button.dataset.add);
});

document.getElementById("cart-items").addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-item]");
  if (removeButton) {
    const id = removeButton.dataset.removeItem;
    if (!cart[id]) return;
    delete cart[id];
    saveCart();
    if (activeSmartBundle && !smartBundleCartIsValid()) clearAppliedSmartBundle();
    renderCart();
    showToast("Item removed from cart. Stock is unchanged until an order is placed.");
    return;
  }
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = button.dataset.quantity;
  cart[id] = (cart[id] || 0) + Number(button.dataset.change);
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  if (activeSmartBundle && !smartBundleCartIsValid()) clearAppliedSmartBundle();
  renderCart();
});
document.getElementById("cart-items").addEventListener("change", (event) => {
  const select = event.target.closest("[data-product-option]");
  if (!select) return;
  const id = select.dataset.productOption;
  const option = select.dataset.option;
  if (!cart[id] || !["sugar", "ice"].includes(option)) return;
  productOptions[id] = normalizedProductOptions({
    ...productOptions[id],
    [option]: select.value
  });
  saveProductOptions();
  renderCheckoutSummary();
});

document.getElementById("open-cart").addEventListener("click", () => {
  if (!currentCustomer) {
    openAuth();
    return;
  }
  openCart();
});
document.getElementById("close-cart").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.getElementById("browse-menu").addEventListener("click", () => {
  closeCart();
  window.location.href = "menu.php";
});

document.getElementById("checkout-button").addEventListener("click", () => {
  if (!currentCustomer) {
    closeCart();
    openAuth();
    return;
  }
  closeCart();
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  setOverlayState();
  updateCheckoutEstimate();
  checkoutModal.querySelector("input").focus();
});
document.getElementById("checkout-edit-order").addEventListener("click", () => {
  closeCheckout();
  openCart();
});
document.getElementById("close-checkout").addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", (event) => {
  if (event.target === checkoutModal) closeCheckout();
});
checkoutModal.querySelector('[name="delivery"]').addEventListener("change", updateCheckoutEstimate);
checkoutModal.querySelector('[name="promo_code"]').addEventListener("input", (event) => {
  if (activeSmartBundle) {
    activeSmartBundle = null;
    checkoutModal.querySelector('[name="bundle_token"]').value = "";
  }
  updateCheckoutEstimate();
});
document.getElementById("smart-bundle-button")?.addEventListener("click", applySmartBundle);

document.getElementById("checkout-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (!currentCustomer) {
    closeCheckout();
    openAuth();
    return;
  }
  if (!apiAvailable) {
    showToast("The store server is not ready. Start XAMPP and import database/sql/schema.sql.");
    return;
  }
  const formData = new FormData(form);
  const orderData = Object.fromEntries(formData.entries());
  if (activeSmartBundle) orderData.promo_code = "SMARTBUNDLE";
  const phone = String(orderData.phone).replace(/\D/g, "");
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Saving order...";
  try {
    const order = await apiRequest("checkout", {
      ...orderData,
      phone,
      outlet_id: Number(orderData.outlet_id),
      cart,
      product_options: Object.fromEntries(Object.keys(cart).map((id) => [id, normalizedProductOptions(productOptions[id])]))
    });
    lastOrder = { orderNo: order.order_no, phone, order };
    if (order.promo_code) currentCustomer.promo_available = false;
    cart = {};
    activeSmartBundle = null;
    smartBundleOffer = null;
    saveCart();
    renderCart();
    form.reset();
    updateCheckoutNoteCount();
    updateCheckoutEstimate();
    closeCheckout();
    showOrderConfirmation();
    void refreshSmartBundle();
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = `Place order ${iconMarkup("arrow-right")}`;
  }
});

function showOrderConfirmation() {
  if (!lastOrder) return;
  const { orderNo, order } = lastOrder;
  document.getElementById("confirmation-summary").textContent =
    `Order number ${orderNo}. Total ${formatRupiah(order.total)} via ${order.payment_method}. Save this number to track your order.`;
  const isOnlinePayment = order.payment_method === "Midtrans Snap" && Boolean(order.payment_url);
  document.getElementById("payment-instructions").textContent = order.payment_status === "cash_on_delivery"
    ? "Your cash-on-delivery order has been recorded. Please prepare payment upon delivery."
    : isOnlinePayment
      ? "Choose QRIS, e-wallet, or bank transfer/VA on the Midtrans payment page. After paying, return here and check the status."
      : "Your order has been recorded. Check its payment status using the button below.";
  const paymentLink = document.getElementById("payment-link");
  paymentLink.hidden = !isOnlinePayment;
  paymentLink.href = isOnlinePayment ? order.payment_url : "#";
  document.getElementById("check-payment").hidden = !isOnlinePayment;
  confirmationModal.classList.add("open");
  confirmationModal.setAttribute("aria-hidden", "false");
  setOverlayState();
}

document.getElementById("check-payment").addEventListener("click", async () => {
  if (!lastOrder) return;
  const button = document.getElementById("check-payment");
  button.disabled = true;
  try {
    const result = await apiRequest("check_payment", {
      order_no: lastOrder.orderNo,
      phone: lastOrder.phone
    });
    lastOrder.order.payment_status = result.order.payment_status;
    document.getElementById("payment-instructions").textContent =
      result.order.payment_status === "paid"
        ? "Payment successfully verified by the Midtrans server. Thank you!"
        : result.order.payment_status === "failed"
          ? "Payment expired or failed. Contact the store to place a new order."
          : "Payment confirmation is pending. If you have just paid, wait a moment and check again.";
    button.hidden = result.order.payment_status !== "pending";
    showToast(result.order.payment_status === "paid"
      ? "Payment successfully verified."
      : "Payment status: " + result.order.payment_status);
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
});
document.getElementById("close-confirmation").addEventListener("click", closeConfirmation);
confirmationModal.addEventListener("click", (event) => {
  if (event.target === confirmationModal) closeConfirmation();
});
document.getElementById("confirmation-track").addEventListener("click", () => {
  closeConfirmation();
  if (lastOrder) {
    sessionStorage.setItem("kenangan-kopi-track-order", lastOrder.orderNo);
    sessionStorage.setItem("kenangan-kopi-track-phone", lastOrder.phone);
  }
  window.location.href = "tracking.php";
});

document.getElementById("copy-promo")?.addEventListener("click", async () => {
  const feedback = document.getElementById("promo-feedback");
  try {
    await navigator.clipboard.writeText("KENANGAN15");
    feedback.textContent = "Promo code copied.";
  } catch (error) {
    feedback.textContent = "Promo code: KENANGAN15";
  }
});

document.getElementById("newsletter-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (!apiAvailable) {
    document.getElementById("newsletter-feedback").textContent =
      "The newsletter requires XAMPP and an active database connection.";
    return;
  }
  const email = form.querySelector('input[type="email"]').value;
  try {
    const result = await apiRequest("newsletter", { email });
    document.getElementById("newsletter-feedback").textContent = result.message;
    form.reset();
  } catch (error) {
    document.getElementById("newsletter-feedback").textContent = error.message;
  }
});

document.getElementById("account-button").addEventListener("click", () => {
  if (!currentCustomer) {
    openAuth();
    return;
  }
  const menu = document.getElementById("account-menu");
  menu.hidden = !menu.hidden;
});
document.getElementById("account-sign-in")?.addEventListener("click", openAuth);
function drawCustomerPhotoCrop() {
  const canvas = document.getElementById("customer-photo-crop");
  if (!canvas || !profilePhotoImage) return;
  const size = canvas.width;
  const scale = Math.max(size / profilePhotoImage.naturalWidth, size / profilePhotoImage.naturalHeight) * profilePhotoZoom;
  const width = profilePhotoImage.naturalWidth * scale;
  const height = profilePhotoImage.naturalHeight * scale;
  const maxOffsetX = Math.max(0, (width - size) / 2);
  const maxOffsetY = Math.max(0, (height - size) / 2);
  profilePhotoOffset.x = Math.min(maxOffsetX, Math.max(-maxOffsetX, profilePhotoOffset.x));
  profilePhotoOffset.y = Math.min(maxOffsetY, Math.max(-maxOffsetY, profilePhotoOffset.y));
  const x = (size - width) / 2 + profilePhotoOffset.x;
  const y = (size - height) / 2 + profilePhotoOffset.y;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Photo adjustment is unavailable in this browser.");
  context.clearRect(0, 0, size, size);
  context.fillStyle = "#f0e5d8";
  context.fillRect(0, 0, size, size);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(profilePhotoImage, x, y, width, height);
}

function clearCustomerPhotoCrop() {
  if (profilePhotoObjectUrl) URL.revokeObjectURL(profilePhotoObjectUrl);
  profilePhotoObjectUrl = "";
  profilePhotoImage = null;
  profilePhotoOffset = { x: 0, y: 0 };
  profilePhotoZoom = 1;
  document.getElementById("customer-photo-editor").hidden = true;
  document.getElementById("customer-photo-zoom").value = "1";
}

const customerPhotoFile = document.getElementById("customer-photo-file");
document.getElementById("customer-photo-select")?.addEventListener("click", () => customerPhotoFile.click());
customerPhotoFile?.addEventListener("change", (event) => {
  const file = event.currentTarget.files?.[0];
  event.currentTarget.value = "";
  if (!file) return;
  const feedback = document.getElementById("customer-photo-feedback");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    feedback.textContent = "Choose a JPG, PNG, or WebP photo up to 5 MB.";
    return;
  }
  clearCustomerPhotoCrop();
  feedback.textContent = "";
  const objectUrl = URL.createObjectURL(file);
  profilePhotoObjectUrl = objectUrl;
  const image = new Image();
  image.onload = () => {
    if (profilePhotoObjectUrl !== objectUrl) return;
    if (image.naturalWidth > 12000 || image.naturalHeight > 12000 ||
        image.naturalWidth * image.naturalHeight > 40000000) {
      feedback.textContent = "This photo is too large to adjust. Choose a smaller image.";
      clearCustomerPhotoCrop();
      return;
    }
    profilePhotoImage = image;
    profilePhotoZoom = 1;
    profilePhotoOffset = { x: 0, y: 0 };
    try {
      drawCustomerPhotoCrop();
      document.getElementById("customer-photo-editor").hidden = false;
      document.getElementById("customer-photo-crop").focus();
    } catch (error) {
      feedback.textContent = error.message;
      clearCustomerPhotoCrop();
    }
  };
  image.onerror = () => {
    if (profilePhotoObjectUrl !== objectUrl) return;
    feedback.textContent = "This image could not be opened. Try another photo.";
    clearCustomerPhotoCrop();
  };
  image.src = objectUrl;
});

document.getElementById("customer-photo-zoom")?.addEventListener("input", (event) => {
  profilePhotoZoom = Number(event.currentTarget.value);
  drawCustomerPhotoCrop();
});
const customerPhotoCrop = document.getElementById("customer-photo-crop");
customerPhotoCrop?.addEventListener("pointerdown", (event) => {
  if (!profilePhotoImage || !event.isPrimary) return;
  profilePhotoPointer = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    offsetX: profilePhotoOffset.x,
    offsetY: profilePhotoOffset.y
  };
  customerPhotoCrop.setPointerCapture(event.pointerId);
});
customerPhotoCrop?.addEventListener("pointermove", (event) => {
  if (!profilePhotoPointer || profilePhotoPointer.id !== event.pointerId) return;
  const bounds = customerPhotoCrop.getBoundingClientRect();
  profilePhotoOffset.x = profilePhotoPointer.offsetX +
    (event.clientX - profilePhotoPointer.startX) * customerPhotoCrop.width / bounds.width;
  profilePhotoOffset.y = profilePhotoPointer.offsetY +
    (event.clientY - profilePhotoPointer.startY) * customerPhotoCrop.height / bounds.height;
  drawCustomerPhotoCrop();
});
customerPhotoCrop?.addEventListener("pointerup", () => { profilePhotoPointer = null; });
customerPhotoCrop?.addEventListener("pointercancel", () => { profilePhotoPointer = null; });
customerPhotoCrop?.addEventListener("keydown", (event) => {
  const nudge = event.shiftKey ? 30 : 10;
  const directions = {
    ArrowLeft: [-nudge, 0],
    ArrowRight: [nudge, 0],
    ArrowUp: [0, -nudge],
    ArrowDown: [0, nudge]
  };
  const direction = directions[event.key];
  if (!direction || !profilePhotoImage) return;
  event.preventDefault();
  profilePhotoOffset.x += direction[0];
  profilePhotoOffset.y += direction[1];
  drawCustomerPhotoCrop();
});
document.getElementById("customer-photo-cancel")?.addEventListener("click", clearCustomerPhotoCrop);
document.getElementById("customer-photo-save")?.addEventListener("click", async (event) => {
  if (!profilePhotoImage || !currentCustomer) return;
  const button = event.currentTarget;
  const feedback = document.getElementById("customer-photo-feedback");
  const output = document.createElement("canvas");
  output.width = 512;
  output.height = 512;
  const context = output.getContext("2d");
  if (!context) {
    feedback.textContent = "Photo adjustment is unavailable in this browser.";
    return;
  }
  const previewSize = customerPhotoCrop.width;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    customerPhotoCrop,
    0, 0, previewSize, previewSize,
    0, 0, output.width, output.height
  );
  button.disabled = true;
  button.textContent = "Saving…";
  feedback.textContent = "";
  try {
    const blob = await new Promise((resolve, reject) => {
      output.toBlob((result) => result ? resolve(result) : reject(new Error("The adjusted photo could not be prepared.")), "image/jpeg", 0.9);
    });
    const formData = new FormData();
    formData.append("photo", blob, "profile.jpg");
    const response = await fetch("api.php?action=customer_profile_photo", {
      method: "POST",
      credentials: "same-origin",
      headers: { "X-CSRF-Token": csrfToken },
      body: formData
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The profile photo could not be saved.");
    setCustomer(result.customer);
    feedback.textContent = result.message;
    clearCustomerPhotoCrop();
    showToast(result.message);
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Use photo";
  }
});
document.getElementById("customer-account-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = document.getElementById("customer-account-feedback");
  const button = document.getElementById("customer-account-save");
  if (!currentCustomer) {
    feedback.textContent = "Sign in to update your account.";
    return;
  }
  if (!apiAvailable) {
    feedback.textContent = "Your account cannot be updated while the store is offline.";
    return;
  }
  if (!form.reportValidity()) return;

  button.disabled = true;
  feedback.textContent = "Saving your details…";
  try {
    const result = await apiRequest("customer_profile_update", {
      name: form.elements.name.value,
      address: form.elements.address.value
    });
    setCustomer(result.customer);
    feedback.textContent = result.message;
  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    const result = await apiRequest("logout", {});
    csrfToken = result.csrf;
    setCustomer(null);
    document.getElementById("account-menu").hidden = true;
    closeCart();
    showToast(result.message);
  } catch (error) {
    showToast(error.message);
  }
});

checkoutModal.querySelector('[name="outlet_id"]').addEventListener("change", (event) => {
  localStorage.setItem("kenangan-kopi-outlet", event.currentTarget.value);
  updateOutletSelectionNote();
  if (activeSmartBundle) clearAppliedSmartBundle();
  updateCatalogForOutlet(event.currentTarget.value);
  void refreshSmartBundle();
});
document.getElementById("find-nearest-outlet").addEventListener("click", requestNearestOutlet);

function decodePushKey(value) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

document.getElementById("enable-order-notifications").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  if (!currentCustomer || !pushPublicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    showToast("Push notifications are not available on this device.");
    return;
  }
  button.disabled = true;
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      showToast("Notification permission has not been granted.");
      return;
    }
    const registration = await navigator.serviceWorker.register("service-worker.js");
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodePushKey(pushPublicKey)
      });
    }
    const result = await apiRequest("push_subscribe", { subscription: subscription.toJSON() });
    button.textContent = "Order notifications enabled";
    showToast(result.message);
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
});

document.getElementById("login-tab").addEventListener("click", () => setAuthTab("login"));
document.getElementById("register-tab").addEventListener("click", () => setAuthTab("register"));
document.getElementById("close-auth").addEventListener("click", closeAuth);
document.getElementById("auth-modal").addEventListener("click", (event) => {
  if (event.target.id === "auth-modal") closeAuth();
});

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  const errorElement = document.getElementById("login-error");
  button.disabled = true;
  errorElement.textContent = "";
  try {
    const result = await apiRequest("login", Object.fromEntries(new FormData(form).entries()));
    csrfToken = result.csrf;
    form.reset();
    afterAuthentication(result.customer, result.message);
  } catch (error) {
    errorElement.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

document.getElementById("login-otp-toggle").addEventListener("click", () => {
  document.getElementById("login-form").hidden = true;
  document.getElementById("otp-login-form").hidden = false;
  document.getElementById("otp-login-form").querySelector('[name="phone"]').focus();
});
document.getElementById("login-password-toggle").addEventListener("click", () => {
  document.getElementById("otp-login-form").hidden = true;
  document.getElementById("login-form").hidden = false;
  otpLoginPending = false;
  document.getElementById("login-otp-code-field").hidden = true;
  document.getElementById("login-otp-code-field").querySelector("input").required = false;
  document.getElementById("otp-login-form").reset();
});
document.getElementById("otp-login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = document.getElementById("otp-login-submit");
  const errorElement = document.getElementById("otp-login-error");
  const phone = form.elements.phone.value;
  button.disabled = true;
  errorElement.textContent = "";
  try {
    if (!otpLoginPending) {
      const result = await apiRequest("otp_send", { purpose: "login", phone });
      otpLoginPending = true;
      document.getElementById("login-otp-code-field").hidden = false;
      document.getElementById("login-otp-code-field").querySelector("input").required = true;
      button.textContent = "Verify and sign in";
      if (result.message) errorElement.textContent = result.message;
      form.elements.code.focus();
    } else {
      const result = await apiRequest("otp_verify", { code: form.elements.code.value });
      csrfToken = result.csrf;
      form.reset();
      afterAuthentication(result.customer, result.message);
    }
  } catch (error) {
    errorElement.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

document.getElementById("register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  const errorElement = document.getElementById("register-error");
  button.disabled = true;
  errorElement.textContent = "";
  try {
    const details = Object.fromEntries(new FormData(form).entries());
    if (!otpConfigured) {
      const result = await apiRequest("register", details);
      csrfToken = result.csrf;
      form.reset();
      afterAuthentication(result.customer, result.message);
      return;
    }
    if (!registerOtpPending) {
      const result = await apiRequest("otp_send", { ...details, purpose: "register" });
      registerOtpPending = true;
      document.getElementById("register-otp-code-field").hidden = false;
      document.getElementById("register-otp-code-field").querySelector("input").required = true;
      button.textContent = "Verify and create account";
      errorElement.textContent = result.message;
      form.elements.otp_code.focus();
    } else {
      const result = await apiRequest("otp_verify", { code: form.elements.otp_code.value });
      csrfToken = result.csrf;
      form.reset();
      afterAuthentication(result.customer, result.message);
    }
  } catch (error) {
    errorElement.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

const trackingForm = document.getElementById("tracking-form");
trackingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!trackingForm.reportValidity()) return;
  const resultElement = document.getElementById("tracking-result");
  if (!apiAvailable) {
    resultElement.textContent = "Order tracking requires Apache/MySQL to be running in XAMPP.";
    return;
  }
  const data = Object.fromEntries(new FormData(trackingForm).entries());
  const button = trackingForm.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const result = await apiRequest("track", data);
    renderTrackingResult(result.order);
  } catch (error) {
    resultElement.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
if (trackingForm) {
  const savedOrderNo = sessionStorage.getItem("kenangan-kopi-track-order");
  const savedPhone = sessionStorage.getItem("kenangan-kopi-track-phone");
  if (savedOrderNo && savedPhone) {
    trackingForm.elements.order_no.value = savedOrderNo;
    trackingForm.elements.phone.value = savedPhone;
    sessionStorage.removeItem("kenangan-kopi-track-order");
    sessionStorage.removeItem("kenangan-kopi-track-phone");
    trackingForm.requestSubmit();
  }
}

function renderTrackingResult(order) {
  const statuses = {
    awaiting_payment: "Awaiting payment",
    processing: "Being prepared",
    ready_for_pickup: "Ready for pickup",
    shipped: "On the way",
    completed: "Order completed",
    cancelled: "Order cancelled"
  };
  const payments = { pending: "Awaiting payment", paid: "Paid", cash_on_delivery: "Pay on delivery", failed: "Payment failed" };
  const date = new Date(order.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  const items = order.items.map((item) =>
    `<li>${escapeHtml(item.name)} × ${Number(item.quantity)}${drinkOptionsText(item.options) ? ` · ${escapeHtml(drinkOptionsText(item.options))}` : ""} — ${formatRupiah(Number(item.price) * Number(item.quantity))}</li>`
  ).join("");
  document.getElementById("tracking-result").innerHTML = `
    <article class="tracking-card">
      <div class="tracking-card-heading"><strong>${escapeHtml(order.order_no)}</strong><span>${escapeHtml(date)}</span></div>
      <p class="tracking-status">${escapeHtml(statuses[order.status] || order.status)}</p>
      <ul>${items}</ul>
      <div class="tracking-card-total"><span>Payment · ${escapeHtml(payments[order.payment_status] || order.payment_status)}</span><strong>${formatRupiah(Number(order.total))}</strong></div>
    </article>`;
}

const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
const mainNav = document.getElementById("main-nav");
mobileMenuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    mobileMenuToggle.setAttribute("aria-expanded", "false");
  }
});

function setAssistantPanelOpen(open) {
  assistantPanel.hidden = !open;
  document.getElementById("assistant-widget").classList.toggle("assistant-open", open);
  document.getElementById("assistant-launcher").setAttribute("aria-expanded", String(open));
  if (open) document.getElementById("assistant-input").focus();
}

document.getElementById("assistant-launcher").addEventListener("click", () => {
  setAssistantPanelOpen(assistantPanel.hidden);
});
document.getElementById("close-assistant").addEventListener("click", () => setAssistantPanelOpen(false));
assistantHistoryToggle.addEventListener("click", () => {
  if (assistantBusy) return;
  const showingHistory = !assistantHistorySection.hidden;
  assistantHistorySection.hidden = showingHistory;
  assistantPanel.classList.toggle("show-history", !showingHistory);
  assistantHistoryToggle.setAttribute("aria-expanded", String(!showingHistory));
  if (!showingHistory) renderAssistantHistoryList();
});
async function saveCustomerPersonalization(event) {
  const changedToggle = event.currentTarget;
  if (!currentCustomer) {
    updateAssistantPersonalizationControl();
    return;
  }
  const previous = Boolean(currentCustomer?.ai_personalization_enabled);
  const customerId = currentCustomer.id;
  const enabled = changedToggle.checked;
  [assistantPersonalizationToggle, document.getElementById("account-personalization-toggle")]
    .filter(Boolean)
    .forEach((toggle) => {
      toggle.checked = enabled;
      toggle.disabled = true;
    });
  try {
    const result = await apiRequest("customer_ai_personalization", { enabled });
    if (currentCustomer?.id === customerId) {
      currentCustomer.ai_personalization_enabled = result.ai_personalization_enabled;
    }
    if (!enabled) localStorage.removeItem(menuActivityStorageKey);
    showToast(result.message);
  } catch (error) {
    if (currentCustomer?.id === customerId) {
      currentCustomer.ai_personalization_enabled = previous;
    }
    showToast(error.message);
  } finally {
    updateAssistantPersonalizationControl();
  }
}
assistantPersonalizationToggle.addEventListener("change", saveCustomerPersonalization);
document.getElementById("account-personalization-toggle")?.addEventListener("change", saveCustomerPersonalization);
document.querySelector(".assistant-suggestions").addEventListener("click", (event) => {
  const suggestion = event.target.closest("[data-prompt]");
  if (!suggestion || assistantBusy) return;
  document.getElementById("assistant-input").value = suggestion.dataset.prompt;
  document.getElementById("assistant-form").requestSubmit();
});

function appendAssistantRecommendations(message, productIds) {
  const recommendationList = document.createElement("div");
  recommendationList.className = "assistant-recommendations";
  productIds.forEach((id) => {
    const item = products.find((candidate) => candidate.id === id);
    if (!item) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "assistant-product";
    button.textContent = `Add ${item.name} · ${formatRupiah(item.price)}`;
    button.addEventListener("click", () => {
      recordMenuActivity(item.id);
      addProductToCart(item.id);
    });
    recommendationList.append(button);
  });
  if (recommendationList.childElementCount > 0) message.append(recommendationList);
}

function appendAssistantMessage(text, kind, productIds = []) {
  const isUser = kind.includes("assistant-user");
  const row = document.createElement("div");
  row.className = `assistant-message-row ${isUser ? "assistant-from-user" : "assistant-from-ai"}`;
  const avatar = document.createElement("span");
  avatar.className = `assistant-message-avatar ${isUser ? "assistant-user-avatar" : "assistant-ai-avatar"}`;
  avatar.setAttribute("aria-hidden", "true");
  const fallbackInitial = isUser ? (currentCustomer?.full_name?.trim().charAt(0).toUpperCase() || "Y") : "K";
  if (isUser && currentCustomer?.profile_image_url) {
    const image = document.createElement("img");
    image.alt = "";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      avatar.replaceChildren();
      avatar.textContent = fallbackInitial;
    }, { once: true });
    image.src = currentCustomer.profile_image_url;
    avatar.append(image);
  } else {
    avatar.textContent = fallbackInitial;
  }
  const content = document.createElement("div");
  content.className = "assistant-message-content";
  const label = document.createElement("span");
  label.className = "assistant-message-label";
  label.textContent = isUser ? "You" : "Kenangan";
  const message = document.createElement("div");
  message.className = `assistant-message ${kind}`;
  message.textContent = isUser ? text : cleanAssistantText(text);
  if (kind.includes("assistant-loading")) message.setAttribute("role", "status");
  if (!isUser && productIds.length > 0) appendAssistantRecommendations(message, productIds);
  content.append(label, message);
  row.append(...(isUser ? [content, avatar] : [avatar, content]));
  const messages = document.getElementById("assistant-messages");
  messages.append(row);
  messages.scrollTop = messages.scrollHeight;
  return message;
}

function cleanAssistantText(text) {
  return text.replace(/\*\*/g, "");
}

function assistantStorageKey(customer) {
  return `kenangan-kopi-ai-history-v1-${customer ? `customer-${customer.id}` : "guest"}`;
}

function normalizeAssistantThread(thread) {
  if (!thread || typeof thread.id !== "string" || !Array.isArray(thread.messages)) return null;
  const messages = thread.messages
    .filter((message) =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.length <= 5000
    )
    .slice(-40)
    .map((message) => ({
      role: message.role,
      content: message.role === "assistant" ? cleanAssistantText(message.content) : message.content,
      createdAt: typeof message.createdAt === "string" ? message.createdAt : new Date(0).toISOString(),
      recommendations: Array.isArray(message.recommendations)
        ? message.recommendations.filter((id) => typeof id === "string").slice(0, 10)
        : []
    }));
  if (messages.length === 0) return null;
  return {
    id: thread.id.slice(0, 80),
    title: typeof thread.title === "string" ? thread.title.slice(0, 72) : "Coffee chat",
    updatedAt: typeof thread.updatedAt === "string" ? thread.updatedAt : new Date(0).toISOString(),
    messages
  };
}

function saveAssistantHistory() {
  if (!assistantHistoryStorageUsable) return;
  try {
    assistantThreads.sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt));
    assistantThreads = assistantThreads.slice(0, 12);
    localStorage.setItem(assistantHistoryStorageKey, JSON.stringify({
      version: 1,
      activeId: activeAssistantThreadId,
      threads: assistantThreads
    }));
    assistantHistoryStorageWarningShown = false;
  } catch (error) {
    console.warn("Chat history could not be saved in this browser.", error);
    if (!assistantHistoryStorageWarningShown) {
      showToast("Chat history could not be saved in this browser.");
      assistantHistoryStorageWarningShown = true;
    }
  }
}

function loadAssistantHistory(customer) {
  assistantHistoryStorageKey = assistantStorageKey(customer);
  assistantThreads = [];
  activeAssistantThreadId = null;
  assistantConversation = [];
  assistantHistoryStorageUsable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(assistantHistoryStorageKey) || "{}");
    if (saved && Object.keys(saved).length > 0 &&
        (saved.version !== 1 || !Array.isArray(saved.threads))) {
      throw new Error("Saved chat history has an unsupported format.");
    }
    if (saved && saved.version === 1 && Array.isArray(saved.threads)) {
      assistantThreads = saved.threads
        .map(normalizeAssistantThread)
        .filter(Boolean)
        .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
        .slice(0, 12);
      if (typeof saved.activeId === "string" &&
          assistantThreads.some((thread) => thread.id === saved.activeId)) {
        activeAssistantThreadId = saved.activeId;
      }
    }
  } catch (error) {
    console.warn("Saved chat history could not be read.", error);
    assistantHistoryStorageUsable = false;
    assistantHistoryStorageWarningShown = true;
    showToast("Saved chat history could not be loaded.");
  }
  assistantHistorySection.hidden = true;
  assistantPanel.classList.remove("show-history");
  assistantHistoryToggle.setAttribute("aria-expanded", "false");
  if (activeAssistantThreadId) {
    selectAssistantThread(activeAssistantThreadId, false);
  } else {
    startNewAssistantConversation(false);
  }
  renderAssistantHistoryList();
}

function ensureAssistantThread() {
  let thread = assistantThreads.find((item) => item.id === activeAssistantThreadId);
  if (!thread) {
    const id = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    thread = {
      id,
      title: "Coffee chat",
      updatedAt: new Date().toISOString(),
      messages: []
    };
    assistantThreads.unshift(thread);
    activeAssistantThreadId = id;
  }
  return thread;
}

function saveAssistantHistoryMessage(role, content, recommendations = []) {
  const thread = ensureAssistantThread();
  thread.messages.push({
    role,
    content,
    createdAt: new Date().toISOString(),
    recommendations: role === "assistant" ? recommendations : []
  });
  thread.messages = thread.messages.slice(-40);
  if (role === "user" && thread.title === "Coffee chat") {
    thread.title = content.trim().replace(/\s+/g, " ").slice(0, 72) || "Coffee chat";
  }
  thread.updatedAt = new Date().toISOString();
  saveAssistantHistory();
  renderAssistantHistoryList();
}

function formatAssistantHistoryDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

function renderAssistantHistoryList() {
  assistantHistoryList.replaceChildren();
  if (assistantThreads.length === 0) {
    const empty = document.createElement("p");
    empty.className = "assistant-history-empty";
    empty.textContent = "Your coffee chats will show up here.";
    assistantHistoryList.append(empty);
    assistantClearHistory.disabled = true;
    return;
  }
  assistantClearHistory.disabled = false;
  assistantThreads.forEach((thread) => {
    const row = document.createElement("div");
    row.className = "assistant-history-item";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "assistant-history-open";
    open.dataset.assistantThreadId = thread.id;
    open.setAttribute("aria-current", String(thread.id === activeAssistantThreadId));
    const title = document.createElement("strong");
    title.className = "assistant-history-title";
    title.textContent = thread.title;
    const meta = document.createElement("span");
    meta.className = "assistant-history-meta";
    meta.textContent = `${thread.messages.length} messages · ${formatAssistantHistoryDate(thread.updatedAt)}`;
    open.append(title, meta);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "assistant-history-delete";
    remove.dataset.deleteAssistantThread = thread.id;
    remove.setAttribute("aria-label", `Delete chat: ${thread.title}`);
    remove.title = "Delete chat";
    remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-trash"></use></svg>';
    row.append(open, remove);
    assistantHistoryList.append(row);
  });
}

function selectAssistantThread(threadId, persist = true) {
  const thread = assistantThreads.find((item) => item.id === threadId);
  if (!thread) return;
  activeAssistantThreadId = thread.id;
  assistantConversation = thread.messages
    .slice(-8)
    .map(({ role, content }) => ({ role, content: content.slice(0, 500) }));
  assistantHistorySection.hidden = true;
  assistantPanel.classList.remove("show-history");
  assistantHistoryToggle.setAttribute("aria-expanded", "false");
  const messages = document.getElementById("assistant-messages");
  messages.replaceChildren();
  thread.messages.forEach((message) => {
    appendAssistantMessage(
      message.content,
      message.role === "user" ? "assistant-user" : "assistant-reply",
      message.recommendations
    );
  });
  document.getElementById("assistant-input").value = "";
  if (persist) saveAssistantHistory();
  renderAssistantHistoryList();
}

function startNewAssistantConversation(focusInput = true) {
  activeAssistantThreadId = null;
  assistantConversation = [];
  assistantHistorySection.hidden = true;
  assistantPanel.classList.remove("show-history");
  assistantHistoryToggle.setAttribute("aria-expanded", "false");
  const messages = document.getElementById("assistant-messages");
  messages.replaceChildren();
  appendAssistantMessage(
    "Hi! Tell me how you’re feeling, what you’re craving, or your budget, and I’ll help find a coffee or treat for your moment.",
    "assistant-reply"
  );
  document.getElementById("assistant-input").value = "";
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  document.getElementById("assistant-widget").classList.remove("speaking");
  saveAssistantHistory();
  renderAssistantHistoryList();
  if (focusInput) document.getElementById("assistant-input").focus();
}

assistantHistoryList.addEventListener("click", (event) => {
  if (assistantBusy) return;
  const remove = event.target.closest("[data-delete-assistant-thread]");
  if (remove) {
    const threadId = remove.dataset.deleteAssistantThread;
    assistantThreads = assistantThreads.filter((thread) => thread.id !== threadId);
    if (activeAssistantThreadId === threadId) {
      startNewAssistantConversation(false);
    } else {
      saveAssistantHistory();
      renderAssistantHistoryList();
    }
    return;
  }
  const open = event.target.closest("[data-assistant-thread-id]");
  if (open) selectAssistantThread(open.dataset.assistantThreadId);
});

assistantClearHistory.addEventListener("click", () => {
  if (assistantBusy || assistantThreads.length === 0 ||
      !window.confirm("Clear all saved chats from this browser?")) return;
  assistantThreads = [];
  startNewAssistantConversation(false);
});

document.getElementById("assistant-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.getElementById("assistant-input");
  const message = input.value.trim();
  if (!message || assistantBusy) return;
  assistantBusy = true;
  ensureAssistantThread();
  const requestThreadId = activeAssistantThreadId;
  const requestStorageKey = assistantHistoryStorageKey;
  appendAssistantMessage(message, "assistant-user");
  saveAssistantHistoryMessage("user", message);
  input.value = "";
  input.disabled = true;
  const sendButton = document.querySelector("#assistant-form button[type='submit']");
  const suggestions = document.querySelectorAll(".assistant-suggestions button");
  const historyButtons = assistantHistoryList.querySelectorAll("button");
  sendButton.disabled = true;
  suggestions.forEach((button) => { button.disabled = true; });
  historyButtons.forEach((button) => { button.disabled = true; });
  const loading = appendAssistantMessage("Finding a match…", "assistant-reply assistant-loading");
  try {
    if (!apiAvailable) throw new Error("Chat is unavailable. Please try again later.");
    const result = await apiRequest("assistant", {
      message,
      conversation: assistantConversation.slice(-8),
      menu_activity: getMenuActivityForSuggestions(),
      outlet_id: Number(checkoutModal.querySelector('[name="outlet_id"]').value) || null
    });
    if (typeof result.reply !== "string" || !result.reply.trim() ||
        !Array.isArray(result.recommendations)) {
      throw new Error("Your message could not be displayed. Please try again.");
    }
    const assistantReply = cleanAssistantText(result.reply);
    loading.textContent = assistantReply;
    const recommendedIds = [];
    speakAssistantReply(assistantReply);
    result.recommendations.forEach((product) => {
      const item = products.find((candidate) => candidate.id === product.id);
      if (!item) return;
      recommendedIds.push(item.id);
    });
    appendAssistantRecommendations(loading, recommendedIds);
    if (activeAssistantThreadId === requestThreadId &&
        assistantHistoryStorageKey === requestStorageKey) {
      assistantConversation.push(
        { role: "user", content: message },
        { role: "assistant", content: assistantReply.slice(0, 500) }
      );
      assistantConversation = assistantConversation.slice(-8);
      saveAssistantHistoryMessage("assistant", assistantReply, recommendedIds);
    }
  } catch (error) {
    loading.textContent = error.message;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "assistant-retry";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => {
      const failedRow = retry.closest(".assistant-message-row");
      const previousRow = failedRow?.previousElementSibling;
      if (previousRow?.classList.contains("assistant-from-user")) previousRow.remove();
      failedRow?.remove();
      const thread = assistantThreads.find((item) => item.id === activeAssistantThreadId);
      const lastMessage = thread?.messages[thread.messages.length - 1];
      if (lastMessage?.role === "user" && lastMessage.content === message) {
        thread.messages.pop();
        saveAssistantHistory();
        renderAssistantHistoryList();
      }
      input.value = message;
      document.getElementById("assistant-form").requestSubmit();
    });
    loading.append(document.createTextNode(" "), retry);
  } finally {
    assistantBusy = false;
    input.disabled = false;
    sendButton.disabled = false;
    suggestions.forEach((button) => { button.disabled = false; });
    historyButtons.forEach((button) => { button.disabled = false; });
    if (!assistantPanel.hidden) input.focus();
    document.getElementById("assistant-messages").scrollTop =
      document.getElementById("assistant-messages").scrollHeight;
  }
});

document.getElementById("reset-assistant").addEventListener("click", () => {
  if (!assistantBusy) startNewAssistantConversation();
});

function speakAssistantReply(message) {
  if (!voiceEnabled || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = "en-US";
  utterance.rate = 0.96;
  const mascot = document.getElementById("assistant-widget");
  utterance.onstart = () => mascot.classList.add("speaking");
  utterance.onend = () => mascot.classList.remove("speaking");
  utterance.onerror = () => mascot.classList.remove("speaking");
  window.speechSynthesis.speak(utterance);
}

const voiceToggle = document.getElementById("voice-toggle");
const speechAvailable = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
if (!speechAvailable) {
  voiceEnabled = false;
  voiceToggle.disabled = true;
  voiceToggle.setAttribute("aria-pressed", "false");
  voiceToggle.innerHTML = `${iconMarkup("sound")} Voice is unavailable in this browser`;
}
voiceToggle.addEventListener("click", (event) => {
  voiceEnabled = !voiceEnabled;
  if (!voiceEnabled && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    document.getElementById("assistant-widget").classList.remove("speaking");
  }
  event.currentTarget.setAttribute("aria-pressed", String(voiceEnabled));
  event.currentTarget.innerHTML = voiceEnabled
    ? `${iconMarkup("sound")} Voice on · turn off`
    : `${iconMarkup("sound")} Turn on voice`;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeCheckout();
    closeConfirmation();
    closeAuth();
    setAssistantPanelOpen(false);
  }
});

if (productGrid) renderProducts();
if (categoryList) {
  renderCategories();
  categoryList.addEventListener("scroll", updateCategoryScrollButtons, { passive: true });
  categoryScrollPrevious.addEventListener("click", () => scrollCategories(-1));
  categoryScrollNext.addEventListener("click", () => scrollCategories(1));
  window.addEventListener("resize", updateCategoryScrollButtons);
}
if (featuredCups) {
  renderFeaturedCups();
  updateFeaturedProduct();
}
renderCart();
loadAssistantHistory(null);
initializeStore();
if (featuredCups) startFeaturedRotation();
