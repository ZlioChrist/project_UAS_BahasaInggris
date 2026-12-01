let csrfToken = "";
let dashboardData = { orders: [], products: [], outlets: [], chart: [] };
let activeChartMetric = "orders";
let activePage = "overview";

const formatRupiah = (amount) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(Number(amount) || 0);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function orderOptionsLabel(options) {
  const details = [];
  if (options?.sugar === "less") details.push("less sugar");
  if (options?.sugar === "none") details.push("no sugar");
  if (options?.ice === "less") details.push("less ice");
  if (options?.ice === "none") details.push("no ice");
  return details.length ? ` (${details.join(", ")})` : "";
}

function setMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function hasPhysicalLocation(outlet) {
  return outlet.latitude !== null && outlet.longitude !== null &&
    outlet.latitude !== "" && outlet.longitude !== "" &&
    Number.isFinite(Number(outlet.latitude)) && Number.isFinite(Number(outlet.longitude));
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

function showLogin(message = "", isError = false) {
  document.body.classList.remove("is-admin-authenticated");
  document.getElementById("dashboard").hidden = true;
  document.getElementById("login-panel").hidden = false;
  setMessage(document.getElementById("login-message"), message, isError);
}

function showDashboard() {
  document.body.classList.add("is-admin-authenticated");
  document.getElementById("login-panel").hidden = true;
  document.getElementById("dashboard").hidden = false;
  navigateAdminPage(activePage);
}

function navigateAdminPage(page) {
  const allowedPages = ["overview", "orders", "products", "stock", "outlets", "kitchen"];
  activePage = allowedPages.includes(page) ? page : "overview";
  document.querySelectorAll("[data-page-view]").forEach((view) => {
    view.hidden = view.dataset.pageView !== activePage;
  });
  document.querySelectorAll(".admin-nav .nav-link").forEach((link) => {
    const active = link.dataset.page === activePage;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  filterDashboard(document.getElementById("admin-search").value);
}

const orderStatuses = {
  awaiting_payment: "Awaiting payment",
  processing: "Processing",
  ready_for_pickup: "Ready for pickup",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled"
};
const paymentStatuses = {
  pending: "Awaiting payment",
  paid: "Paid",
  cash_on_delivery: "Cash on delivery",
  failed: "Failed"
};
const paymentMethods = {
  midtrans_snap: "Midtrans",
  cod: "Cash on delivery"
};
const deliveryMethods = {
  regular: "Regular",
  same_day: "Same-day",
  pickup: "Store pickup"
};

function availableOrderStatuses(order) {
  const options = [order.status];
  if (order.status === "awaiting_payment") {
    options.push("cancelled");
  } else if (order.status === "processing") {
    if (order.delivery_method === "pickup") options.push("ready_for_pickup");
    options.push("shipped", "completed", "cancelled");
  } else if (order.status === "ready_for_pickup") {
    options.push("completed", "cancelled");
  } else if (order.status === "shipped") {
    options.push("completed");
  }
  return [...new Set(options)];
}

function renderOrders(orders) {
  const body = document.getElementById("orders-body");
  if (orders.length === 0) {
    body.innerHTML = '<tr><td colspan="7" class="empty-row">No orders yet.</td></tr>';
    return;
  }
  body.innerHTML = orders.map((order) => {
    const items = (order.items || []).map((item) =>
      `${escapeHtml(item.name)} × ${Number(item.quantity)}${escapeHtml(orderOptionsLabel(item.options))}`
    ).join("<br>");
    const customerNote = typeof order.customer_note === "string" && order.customer_note.trim()
      ? `<small class="admin-order-note"><strong>Customer note:</strong> ${escapeHtml(order.customer_note)}</small>`
      : "";
    const options = availableOrderStatuses(order).map((status) =>
      `<option value="${status}"${status === order.status ? " selected" : ""}>${escapeHtml(orderStatuses[status] || status)}</option>`
    ).join("");
    const date = new Date(String(order.created_at).replace(" ", "T")).toLocaleString("en-US", {
      dateStyle: "medium", timeStyle: "short"
    });
    return `<tr data-order-no="${escapeHtml(order.order_no)}">
      <td data-label="Order"><strong>${escapeHtml(order.order_no)}</strong><small>${escapeHtml(date)}</small></td>
      <td data-label="Customer">${escapeHtml(order.customer_name)}<small>${escapeHtml(order.customer_email)}</small><small>${escapeHtml(order.customer_phone)}</small><small>Outlet · ${escapeHtml(order.outlet_name || "Not specified")}</small><small>${escapeHtml(deliveryMethods[order.delivery_method] || order.delivery_method)} · ${escapeHtml(order.delivery_address)}</small></td>
      <td data-label="Items">${items || "—"}${customerNote}</td>
      <td data-label="Payment">${escapeHtml(paymentMethods[order.payment_method] || order.payment_method)}<small>${escapeHtml(paymentStatuses[order.payment_status] || order.payment_status)}</small></td>
      <td data-label="Total"><strong>${formatRupiah(order.total)}</strong></td>
      <td data-label="Order status"><label class="sr-only" for="status-${Number(order.id)}">Order status ${escapeHtml(order.order_no)}</label><select id="status-${Number(order.id)}" name="status">${options}</select></td>
      <td data-label="Actions"><button class="button button-small button-dark" type="button" data-save-order>Save</button></td>
    </tr>`;
  }).join("");

  body.querySelectorAll("[data-save-order]").forEach((button) => {
    button.addEventListener("click", () => updateOrder(button));
  });
}

function renderProducts(products) {
  const body = document.getElementById("products-body");
  document.getElementById("product-count").textContent = `${products.length} items`;
  if (products.length === 0) {
    body.innerHTML = '<tr><td colspan="5" class="empty-row">No menu items yet.</td></tr>';
    return;
  }
  body.innerHTML = products.map((product) => `<tr data-product-id="${escapeHtml(product.id)}">
    <td data-label="Menu item"><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.id)}</small></td>
    <td data-label="Category">${escapeHtml(product.category)}</td>
    <td data-label="Price"><strong>${formatRupiah(product.price)}</strong></td>
    <td data-label="Availability"><span class="availability ${Number(product.is_active) === 1 && Number(product.stock) > 0 ? "is-available" : "is-unavailable"}">${Number(product.is_active) === 1 && Number(product.stock) > 0 ? "Available" : "Unavailable"}</span></td>
    <td class="action-cell" data-label="Actions"><button class="button button-small button-light" type="button" data-edit-product>Edit</button>
      <button class="button button-small button-danger" type="button" data-delete-product>Delete</button></td>
  </tr>`).join("");
  body.querySelectorAll("[data-edit-product]").forEach((button) => {
    button.addEventListener("click", () => openProductDialog(button.closest("tr").dataset.productId));
  });
  body.querySelectorAll("[data-delete-product]").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button));
  });
}

function renderStock(products) {
  const body = document.getElementById("stock-body");
  const outlets = dashboardData.outlets.filter((outlet) => Number(outlet.is_active) === 1);
  const select = document.getElementById("stock-outlet-select");
  const selectedId = (select.value && outlets.some((outlet) => String(outlet.id) === select.value)
    ? select.value
    : String(outlets[0]?.id || ""));
  select.replaceChildren(...outlets.map((outlet) =>
    new Option(hasPhysicalLocation(outlet) ? outlet.name : `${outlet.name} · Online`, String(outlet.id))
  ));
  select.value = selectedId;
  document.getElementById("stock-count").textContent = `${products.length} items · ${outlets.length} outlets`;
  const selectedProducts = products.map((product) => ({
    ...product,
    currentStock: Number(product.outlet_stock?.[selectedId] || 0)
  }));
  document.getElementById("inventory-menu-total").textContent = String(selectedProducts.length);
  document.getElementById("inventory-unit-total").textContent = new Intl.NumberFormat("id-ID")
    .format(selectedProducts.reduce((total, product) =>
      total + (Number(product.is_active) === 1 ? product.currentStock : 0), 0
    ));
  document.getElementById("inventory-low-total").textContent = String(
    selectedProducts.filter((product) => Number(product.is_active) === 1 && product.currentStock <= 10).length
  );
  if (outlets.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="empty-row">Add an active outlet first to manage location-specific inventory.</td></tr>';
    return;
  }
  if (products.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="empty-row">No menu items to manage.</td></tr>';
    return;
  }
  body.innerHTML = products.map((product) => {
    const stock = Number(product.outlet_stock?.[selectedId] || 0);
    const isActive = Number(product.is_active) === 1;
    const stockState = !isActive ? "Inactive" : stock === 0 ? "Out of stock" : stock <= 10 ? "Low stock" : "Available";
    const stockClass = !isActive || stock === 0 ? "is-unavailable" : stock <= 10 ? "is-low" : "is-available";
    return `<tr data-product-id="${escapeHtml(product.id)}" data-outlet-id="${escapeHtml(selectedId)}">
      <td data-label="Menu"><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.id)}</small></td>
      <td data-label="Kategori">${escapeHtml(product.category)}</td>
      <td data-label="Current stock"><strong>${stock}</strong> units</td>
      <td data-label="Availability"><span class="availability ${stockClass}">${stockState}</span></td>
      <td data-label="New stock"><label class="sr-only" for="stock-${escapeHtml(product.id)}">New stock for ${escapeHtml(product.name)}</label>
        <input id="stock-${escapeHtml(product.id)}" name="stock" type="number" min="0" max="100000" step="1" required value="${stock}"></td>
      <td data-label="Actions"><button class="button button-small button-dark" type="button" data-save-stock>Save</button></td>
    </tr>`;
  }).join("");
  body.querySelectorAll("[data-save-stock]").forEach((button) => {
    button.addEventListener("click", () => updateStock(button));
  });
}

function renderOutlets(outlets) {
  const body = document.getElementById("outlets-body");
  const activeOutlets = outlets.filter((outlet) => Number(outlet.is_active) === 1);
  const physicalOutlets = activeOutlets.filter(hasPhysicalLocation);
  document.getElementById("outlet-count").textContent = `${outlets.length} outlets`;
  document.getElementById("outlet-active-total").textContent = String(activeOutlets.length);
  document.getElementById("outlet-physical-total").textContent = String(physicalOutlets.length);
  document.getElementById("outlet-online-total").textContent = String(activeOutlets.length - physicalOutlets.length);
  if (outlets.length === 0) {
    body.innerHTML = '<tr><td colspan="5" class="empty-row">No outlets yet. Add an actual outlet location above.</td></tr>';
    return;
  }
  body.innerHTML = outlets.map((outlet) => `<tr data-outlet-id="${Number(outlet.id)}">
    <td data-label="Name & address"><div class="outlet-row-fields"><input name="name" aria-label="Outlet name" required maxlength="120" value="${escapeHtml(outlet.name)}"><input name="address" aria-label="Outlet address" required maxlength="500" value="${escapeHtml(outlet.address)}"></div></td>
    <td data-label="Coordinates"><div class="outlet-coordinate-fields"><input name="latitude" aria-label="Latitude" type="number" min="-90" max="90" step="any" placeholder="Latitude" value="${outlet.latitude === null ? "" : Number(outlet.latitude)}"><input name="longitude" aria-label="Longitude" type="number" min="-180" max="180" step="any" placeholder="Longitude" value="${outlet.longitude === null ? "" : Number(outlet.longitude)}"></div>${outlet.latitude === null || outlet.longitude === null ? "<small>No physical coordinates</small>" : ""}</td>
    <td data-label="Phone"><input name="phone" type="tel" inputmode="tel" aria-label="Outlet phone" maxlength="20" value="${escapeHtml(outlet.phone || "")}"></td>
    <td data-label="Status"><select class="outlet-status-select" name="is_active" aria-label="Outlet status"><option value="1"${Number(outlet.is_active) === 1 ? " selected" : ""}>Active</option><option value="0"${Number(outlet.is_active) !== 1 ? " selected" : ""}>Inactive</option></select></td>
    <td data-label="Actions" class="action-cell"><button class="button button-small button-dark" type="button" data-update-outlet>Save</button><button class="button button-small button-danger" type="button" data-delete-outlet>Delete</button></td>
  </tr>`).join("");
  body.querySelectorAll("[data-update-outlet]").forEach((button) => {
    button.addEventListener("click", () => updateOutlet(button));
  });
  body.querySelectorAll("[data-delete-outlet]").forEach((button) => {
    button.addEventListener("click", () => deleteOutlet(button));
  });
}

function renderKitchenOrders(orders = dashboardData.orders) {
  const body = document.getElementById("kitchen-orders-body");
  const select = document.getElementById("kitchen-outlet-select");
  const outlets = dashboardData.outlets.filter((outlet) => Number(outlet.is_active) === 1);
  const selectedId = select.value;
  const options = [new Option("All outlets", "")];
  outlets.forEach((outlet) => options.push(new Option(outlet.name, String(outlet.id))));
  select.replaceChildren(...options);
  select.value = selectedId && outlets.some((outlet) => String(outlet.id) === selectedId) ? selectedId : "";
  const queue = orders.filter((order) =>
    ["processing", "ready_for_pickup"].includes(order.status) &&
    (!select.value || String(order.outlet_id) === select.value)
  );
  const preparingCount = queue.filter((order) => order.status === "processing").length;
  const readyCount = queue.filter((order) => order.status === "ready_for_pickup").length;
  document.getElementById("kitchen-queue-count").textContent = `${queue.length} orders`;
  document.getElementById("kitchen-preparing-total").textContent = String(preparingCount);
  document.getElementById("kitchen-ready-total").textContent = String(readyCount);
  if (queue.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="empty-row">No orders in the kitchen queue for this outlet.</td></tr>';
    return;
  }
  body.innerHTML = queue.map((order) => {
    const items = (order.items || []).map((item) =>
      `<strong>${Number(item.quantity)}×</strong> ${escapeHtml(item.name)}${escapeHtml(orderOptionsLabel(item.options))}`
    ).join("<br>");
    const customerNote = typeof order.customer_note === "string" && order.customer_note.trim()
      ? `<small class="admin-order-note"><strong>Customer note:</strong> ${escapeHtml(order.customer_note)}</small>`
      : "";
    const nextStatus = order.delivery_method === "pickup" ? "ready_for_pickup" : "shipped";
    const nextLabel = order.delivery_method === "pickup" ? "Ready for pickup" : "Ready to ship";
    return `<tr data-order-no="${escapeHtml(order.order_no)}">
      <td data-label="Order"><strong>${escapeHtml(order.order_no)}</strong><small>${new Date(String(order.created_at).replace(" ", "T")).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</small></td>
      <td data-label="Items to prepare">${items || "—"}${customerNote}</td>
      <td data-label="Outlet">${escapeHtml(order.outlet_name || "—")}</td>
      <td data-label="Method">${escapeHtml(deliveryMethods[order.delivery_method] || order.delivery_method)}</td>
      <td data-label="Kitchen status"><span class="availability ${order.status === "ready_for_pickup" ? "is-available" : "is-low"}">${escapeHtml(orderStatuses[order.status] || order.status)}</span></td>
      <td data-label="Actions"><button class="button button-small button-dark" type="button" data-kitchen-ready="${nextStatus}">${nextLabel}</button></td>
    </tr>`;
  }).join("");
  body.querySelectorAll("[data-kitchen-ready]").forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const result = await apiRequest("admin_update_order", {
          order_no: button.closest("tr").dataset.orderNo,
          status: button.dataset.kitchenReady
        });
        if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
      } catch (error) {
        setMessage(document.getElementById("dashboard-message"), error.message, true);
      } finally {
        button.disabled = false;
      }
    });
  });
}

function chartLabel(date) {
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" })
    .format(new Date(`${date}T12:00:00`));
}

function compactRupiah(amount) {
  if (amount >= 1_000_000) {
    return `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(amount / 1_000_000)}M`;
  }
  if (amount >= 1000) {
    return `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount / 1000)}K`;
  }
  return formatRupiah(amount);
}

function renderChart(svg, points, metric, color, isRevenue = false) {
  const width = Math.max(svg.parentElement.clientWidth, 360);
  const height = 250;
  const plot = { left: 60, right: width - 20, top: 20, bottom: 194 };
  const values = points.map((point) => Number(point[metric]) || 0);
  const maximum = Math.max(1, ...values);
  const scaleMaximum = isRevenue
    ? Math.max(1000, niceScale(maximum * 1.15))
    : Math.max(4, Math.ceil(maximum * 1.15));
  const x = (index) => plot.left + index * (plot.right - plot.left) / Math.max(points.length - 1, 1);
  const y = (value) => plot.bottom - (value / scaleMaximum) * (plot.bottom - plot.top);
  const ticks = Array.from({ length: 5 }, (_, index) => scaleMaximum * (4 - index) / 4);
  const grid = ticks.map((tick) => {
    const position = y(tick);
    const label = isRevenue ? compactRupiah(tick) : String(Math.round(tick));
    return `<line class="chart-grid-line" x1="${plot.left}" y1="${position}" x2="${plot.right}" y2="${position}"></line>
      <text class="chart-axis-label" x="${plot.left - 10}" y="${position + 4}" text-anchor="end">${label}</text>`;
  }).join("");
  const labels = points.map((point, index) =>
    `<text class="chart-date-label" x="${x(index)}" y="${height - 13}" text-anchor="middle">${chartLabel(point.date)}</text>`
  ).join("");

  if (isRevenue) {
    const line = points.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(Number(point[metric]) || 0)}`).join(" ");
    const area = `${line} L ${plot.right} ${plot.bottom} L ${plot.left} ${plot.bottom} Z`;
    const markers = points.map((point, index) => {
      const value = Number(point[metric]) || 0;
      return `<circle class="chart-marker" cx="${x(index)}" cy="${y(value)}" r="4"><title>${chartLabel(point.date)}: ${formatRupiah(value)}</title></circle>`;
    }).join("");
    const emptyLabel = values.every((value) => value === 0)
      ? `<text class="chart-empty-label" x="${(plot.left + plot.right) / 2}" y="${plot.top + 24}" text-anchor="middle">No paid transactions this week yet</text>`
      : "";
    svg.innerHTML = `<defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".2"></stop><stop offset="100%" stop-color="${color}" stop-opacity="0"></stop></linearGradient></defs>
      ${grid}<path class="chart-area" d="${area}"></path><path class="chart-line" d="${line}"></path>${markers}${emptyLabel}${labels}`;
  } else {
    const barWidth = Math.min(34, (plot.right - plot.left) / Math.max(points.length, 1) * 0.58);
    const bars = points.map((point, index) => {
      const value = Number(point[metric]) || 0;
      const barHeight = Math.max(value > 0 ? 3 : 0, plot.bottom - y(value));
      const barX = x(index) - barWidth / 2;
      const barY = plot.bottom - barHeight;
      const latestClass = index === points.length - 1 ? " is-latest" : "";
      return `<rect class="chart-bar${latestClass}" x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="7"><title>${chartLabel(point.date)}: ${value} orders</title></rect>`;
    }).join("");
    const emptyLabel = values.every((value) => value === 0)
      ? `<text class="chart-empty-label" x="${(plot.left + plot.right) / 2}" y="${plot.top + 24}" text-anchor="middle">No orders this week yet</text>`
      : "";
    svg.innerHTML = `${grid}<line class="chart-baseline" x1="${plot.left}" y1="${plot.bottom}" x2="${plot.right}" y2="${plot.bottom}"></line>${bars}${emptyLabel}${labels}`;
  }
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("aria-label", isRevenue
    ? "Daily revenue chart for the last seven days"
    : "Order count chart for the last seven days");
}

function niceScale(value) {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const fraction = value / magnitude;
  const factor = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return factor * magnitude;
}

function renderDashboard(data) {
  dashboardData = data;
  dashboardData.outlets = Array.isArray(data.outlets) ? data.outlets : [];
  const pendingCount = data.orders.filter((order) => order.payment_status === "pending").length;
  const chart = Array.isArray(data.chart) ? data.chart : [];
  const weeklyOrders = chart.reduce((total, day) => total + Number(day.orders || 0), 0);
  const weeklyRevenue = chart.reduce((total, day) => total + Number(day.revenue || 0), 0);
  document.getElementById("stat-orders").textContent = String(weeklyOrders);
  document.getElementById("stat-pending").textContent = String(pendingCount);
  document.getElementById("stat-revenue").textContent = formatRupiah(weeklyRevenue);
  document.getElementById("stat-products").textContent =
    String(data.products.filter((product) => Number(product.is_active) === 1).length);
  document.getElementById("order-count").textContent = `${data.orders.length} recent orders`;
  document.getElementById("insight-revenue").textContent = formatRupiah(weeklyRevenue);
  document.getElementById("insight-orders").textContent = String(weeklyOrders);
  document.getElementById("insight-pending").textContent = String(pendingCount);
  document.getElementById("sidebar-order-count").textContent = String(Math.min(data.orders.length, 99));
  renderPerformanceChart(chart);
  renderOrders(data.orders);
  renderProducts(data.products);
  renderOutlets(dashboardData.outlets);
  renderStock(data.products);
  renderKitchenOrders(data.orders);
  filterDashboard(document.getElementById("admin-search").value);
}

function renderPerformanceChart(chart) {
  const isRevenue = activeChartMetric === "revenue";
  const svg = document.getElementById("performance-chart");
  const toggleOrders = document.getElementById("chart-orders-toggle");
  const toggleRevenue = document.getElementById("chart-revenue-toggle");
  toggleOrders.classList.toggle("active", !isRevenue);
  toggleOrders.setAttribute("aria-pressed", String(!isRevenue));
  toggleRevenue.classList.toggle("active", isRevenue);
  toggleRevenue.setAttribute("aria-pressed", String(isRevenue));
  document.getElementById("chart-title").textContent = isRevenue ? "Daily revenue" : "Orders received";
  document.getElementById("chart-description").textContent = isRevenue
    ? "Total successful payments recorded each day."
    : "Number of orders placed each day.";
  document.getElementById("chart-legend-label").textContent = isRevenue ? "Paid revenue" : "Orders";
  const legendDot = document.getElementById("chart-legend-dot");
  legendDot.classList.toggle("revenue-dot", isRevenue);
  legendDot.classList.toggle("orders-dot", !isRevenue);
  renderChart(svg, chart, activeChartMetric, isRevenue ? "#8a6043" : "#a46d48", isRevenue);
}

let chartResizeTimer;
window.addEventListener("resize", () => {
  window.clearTimeout(chartResizeTimer);
  chartResizeTimer = window.setTimeout(() => {
    if (dashboardData.chart) renderPerformanceChart(dashboardData.chart);
  }, 100);
});

function filterDashboard(query) {
  const normalizedQuery = query.trim().toLocaleLowerCase("en");
  const page = document.querySelector(`[data-page-view="${activePage}"]`);
  page?.querySelectorAll("tbody tr").forEach((row) => {
    row.hidden = normalizedQuery !== "" && !row.textContent.toLocaleLowerCase("en").includes(normalizedQuery);
  });
}

async function loadDashboard() {
  const message = document.getElementById("dashboard-message");
  setMessage(message, "Loading store data...");
  try {
    const result = await apiRequest("admin_data", {});
    renderDashboard(result);
    setMessage(message, "Store data updated.");
    showDashboard();
    return true;
  } catch (error) {
    if (error.message.includes("admin")) {
      showLogin("Your admin session has expired. Please sign in again.");
      return false;
    }
    setMessage(message, error.message, true);
    return false;
  }
}

async function updateOrder(button) {
  const row = button.closest("tr");
  const status = row.querySelector('[name="status"]').value;
  const orderNo = row.dataset.orderNo;
  const current = dashboardData.orders.find((order) => order.order_no === orderNo);
  if (current && current.status === status) {
    setMessage(document.getElementById("dashboard-message"), "The order status has not changed.");
    return;
  }
  button.disabled = true;
  try {
    const result = await apiRequest("admin_update_order", { order_no: orderNo, status });
    if (await loadDashboard()) {
      setMessage(document.getElementById("dashboard-message"), result.message);
    }
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
}

async function updateStock(button) {
  const row = button.closest("tr");
  const stock = row.querySelector('[name="stock"]');
  if (!stock.reportValidity()) return;
  const data = {
    id: row.dataset.productId,
    outlet_id: Number(row.dataset.outletId),
    stock: Number(stock.value)
  };
  const current = dashboardData.products.find((product) => product.id === data.id);
  if (current && Number(current.outlet_stock?.[String(data.outlet_id)] || 0) === data.stock) {
    setMessage(document.getElementById("dashboard-message"), "The stock quantity has not changed.");
    return;
  }
  button.disabled = true;
  try {
    const result = await apiRequest("admin_update_stock", data);
    if (await loadDashboard()) {
      setMessage(document.getElementById("dashboard-message"), result.message);
    }
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
}

async function updateOutlet(button) {
  const row = button.closest("tr");
  const fields = ["name", "address", "latitude", "longitude", "phone", "is_active"];
  const values = Object.fromEntries(fields.map((field) => [field, row.querySelector(`[name="${field}"]`).value]));
  for (const input of row.querySelectorAll("input[required]")) {
    if (!input.reportValidity()) return;
  }
  button.disabled = true;
  try {
    const result = await apiRequest("admin_update_outlet", { ...values, id: Number(row.dataset.outletId) });
    if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
}

async function deleteOutlet(button) {
  const row = button.closest("tr");
  if (!window.confirm("Delete this outlet? Outlets with order history will only be deactivated.")) return;
  button.disabled = true;
  try {
    const result = await apiRequest("admin_delete_outlet", { id: Number(row.dataset.outletId) });
    if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
}

function openProductDialog(productId = "") {
  const dialog = document.getElementById("product-dialog");
  const form = document.getElementById("product-form");
  const product = dashboardData.products.find((item) => item.id === productId);
  form.reset();
  form.elements.id.value = product ? product.id : "";
  form.elements.is_active.value = product ? String(Number(product.is_active)) : "1";
  if (product) {
    form.elements.name.value = product.name;
    form.elements.category.value = product.category;
    form.elements.description.value = product.description;
    form.elements.price.value = Number(product.price);
    form.elements.image_url.value = product.image_url;
    form.elements.badge.value = product.badge;
  }
  document.getElementById("product-dialog-title").textContent = product ? "Edit menu item" : "Add menu item";
  setMessage(document.getElementById("product-form-message"), "");
  dialog.showModal();
}

function productSlug(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

async function deleteProduct(button) {
  const row = button.closest("tr");
  const product = dashboardData.products.find((item) => item.id === row.dataset.productId);
  if (!product || !window.confirm(`Delete "${product.name}"? If it has been ordered before, it will be deactivated to preserve transaction history and stock returns.`)) {
    return;
  }
  button.disabled = true;
  try {
    const result = await apiRequest("admin_delete_product", { id: product.id });
    if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
}

document.getElementById("product-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const submitButton = form.querySelector('[type="submit"]');
  const message = document.getElementById("product-form-message");
  const data = Object.fromEntries(new FormData(form).entries());
  const isNew = data.id === "";
  if (isNew) {
    const slug = productSlug(`${data.category}-${data.name}`) || "new-item";
    data.id = `menu-${slug}-${Date.now().toString(36)}`.slice(0, 64);
  }
  data.price = Number(data.price);
  data.is_active = Number(data.is_active);
  submitButton.disabled = true;
  setMessage(message, "");
  try {
    const result = await apiRequest(isNew ? "admin_create_product" : "admin_update_product", data);
    document.getElementById("product-dialog").close();
    if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
  } catch (error) {
    setMessage(message, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

async function initializeAdmin() {
  try {
    const session = await apiRequest("bootstrap");
    csrfToken = session.csrf;
    if (session.is_admin) {
      showDashboard();
      await loadDashboard();
    } else {
      showLogin();
    }
  } catch (error) {
    showLogin(error.message, true);
  }
}

document.getElementById("admin-login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  const message = document.getElementById("login-message");
  button.disabled = true;
  setMessage(message, "");
  try {
    const credentials = Object.fromEntries(new FormData(form).entries());
    const result = await apiRequest("admin_login", credentials);
    csrfToken = result.csrf;
    form.reset();
    showDashboard();
    await loadDashboard();
  } catch (error) {
    setMessage(message, error.message, true);
  } finally {
    button.disabled = false;
  }
});

document.getElementById("refresh-button").addEventListener("click", loadDashboard);
document.getElementById("refresh-kitchen-button").addEventListener("click", loadDashboard);
document.getElementById("stock-outlet-select").addEventListener("change", () => renderStock(dashboardData.products));
document.getElementById("kitchen-outlet-select").addEventListener("change", () => renderKitchenOrders());
document.getElementById("outlet-create-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(form).entries());
    data.latitude = data.latitude === "" ? null : Number(data.latitude);
    data.longitude = data.longitude === "" ? null : Number(data.longitude);
    const result = await apiRequest("admin_create_outlet", data);
    form.reset();
    if (await loadDashboard()) setMessage(document.getElementById("dashboard-message"), result.message);
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
});
document.getElementById("chart-orders-toggle").addEventListener("click", () => {
  activeChartMetric = "orders";
  renderPerformanceChart(dashboardData.chart || []);
});
document.getElementById("chart-revenue-toggle").addEventListener("click", () => {
  activeChartMetric = "revenue";
  renderPerformanceChart(dashboardData.chart || []);
});
document.getElementById("admin-search").addEventListener("input", (event) => {
  filterDashboard(event.currentTarget.value);
});
document.getElementById("admin-search").addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === "k") {
    event.preventDefault();
    event.currentTarget.focus();
  }
});
document.querySelectorAll(".admin-nav .nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const page = link.dataset.page;
    history.replaceState(null, "", `#${page}`);
    navigateAdminPage(page);
  });
});
window.addEventListener("hashchange", () => navigateAdminPage(location.hash.slice(1)));
document.getElementById("add-product-button").addEventListener("click", () => openProductDialog());
document.getElementById("close-product-dialog").addEventListener("click", () => {
  document.getElementById("product-dialog").close();
});
document.getElementById("cancel-product-dialog").addEventListener("click", () => {
  document.getElementById("product-dialog").close();
});
document.getElementById("product-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
document.getElementById("logout-button").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const result = await apiRequest("admin_logout", {});
    csrfToken = result.csrf;
    showLogin(result.message);
  } catch (error) {
    setMessage(document.getElementById("dashboard-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
});

document.getElementById("today-label").textContent =
  new Intl.DateTimeFormat("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date());
activePage = location.hash.slice(1) || "overview";
initializeAdmin();
window.setInterval(() => {
  if (!document.getElementById("dashboard").hidden && activePage === "kitchen") loadDashboard();
}, 20000);
