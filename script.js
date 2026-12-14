const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Hamburger menu (all pages)
const menuBtn = $("#menu-btn");
const menu = $("#nav-menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "✕" : "☰";
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

// Form helpers
function showMessage(element, text, isError) {
  element.textContent = text;
  element.classList.toggle("error", isError);
}

// Returns true only if every rule passes; marks the fields that fail
function validate(rules, messageElement) {
  const errors = [];
  rules.forEach(([field, isValid, error]) => {
    const ok = isValid(field.value.trim());
    field.classList.toggle("invalid", !ok);
    if (!ok) errors.push(error);
  });
  if (errors.length) showMessage(messageElement, errors.join(" "), true);
  return errors.length === 0;
}
const filled = (value) => value.length >= 2;
const chosen = (value) => value !== "";
const positive = (value) => Number(value) > 0;

// Market Prices: open Buyer Discovery filtered by crop
$$(".find-btn").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.href = "buyers.html?crop=" + encodeURIComponent(button.dataset.crop);
  });
});

if ($("#buyer-search")) {
// Buyer search and crop filter
const search = $("#buyer-search");
const cropFilter = $("#crop-filter");

function filterBuyers() {
  const term = search.value.trim().toLowerCase();
  let shown = 0;
  $$(".buyer").forEach((card) => {
    const { name, city, crop } = card.dataset;
    const matchesText = `${name} ${city} ${crop}`.toLowerCase().includes(term);
    const matchesCrop = cropFilter.value === "all" || cropFilter.value === crop;
    card.hidden = !(matchesText && matchesCrop);
    if (!card.hidden) shown++;
  });
  $("#no-results").hidden = shown > 0;
}
search.addEventListener("input", filterBuyers);
cropFilter.addEventListener("change", filterBuyers);

$("#reset-btn").addEventListener("click", () => {
  search.value = "";
  cropFilter.value = "all";
  $("#buyer-message").textContent = "";
  filterBuyers();
});

$$(".interest-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.closest(".buyer").dataset.name;
    $("#buyer-message").textContent = `Interest in ${name} noted (demo only, nothing was sent).`;
    button.textContent = "Interest noted";
    button.disabled = true;
  });
});

// Apply the crop chosen on the Market Prices page
const wanted = new URLSearchParams(window.location.search).get("crop");
if (["Tomato", "Paddy", "Onion"].includes(wanted)) {
  cropFilter.value = wanted;
  filterBuyers();
}
}

if ($("#lot-form")) {
// Crop lot form
$("#lot-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const message = $("#lot-message");
  const crop = $("#crop-name");
  const quantity = $("#quantity");
  const quality = $("#quality");
  const price = $("#price");
  const place = $("#location");

  const ok = validate([
    [crop, filled, "Enter a crop name."],
    [quantity, positive, "Enter a quantity above 0."],
    [quality, chosen, "Select a quality grade."],
    [price, positive, "Enter a price above 0."],
    [place, filled, "Enter a location."]
  ], message);
  if (!ok) return;

  const item = document.createElement("li");
  item.textContent = `${crop.value.trim()}: ${quantity.value} kg, Grade ${quality.value}, ₹${price.value}/kg, ${place.value.trim()}`;
  $("#lot-list").appendChild(item);
  showMessage(message, "Crop lot created successfully.", false);
  event.target.reset();
});
}

if ($("#transport-form")) {
// Transport form
const dateInput = $("#pickup-date");
const now = new Date();
const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = today;

$("#transport-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const message = $("#transport-message");
  const pickup = $("#pickup");
  const destination = $("#destination");
  const vehicle = $("#vehicle");

  const ok = validate([
    [pickup, filled, "Enter a pickup location."],
    [destination, filled, "Enter a destination."],
    [vehicle, chosen, "Select a vehicle."],
    [dateInput, (value) => value !== "" && value >= today, "Choose today or a later date."]
  ], message);
  if (!ok) return;

  showMessage(message, `Sample request prepared: ${vehicle.value}, ${pickup.value.trim()} to ${destination.value.trim()} on ${dateInput.value}.`, false);
  event.target.reset();
});
}

if ($("#payment-list")) {
// Payment tracking
const payments = [
  { crop: "Tomato", buyer: "ABC Foods", quantity: "500 kg", amount: 14000, status: "Pending" },
  { crop: "Onion", buyer: "Agro Traders", quantity: "300 kg", amount: 9600, status: "Processing" },
  { crop: "Paddy", buyer: "FreshMart", quantity: "10 quintals", amount: 23500, status: "Completed" }
];
const nextStatus = { Pending: "Processing", Processing: "Completed" };
let activeStatus = "All";

function renderPayments() {
  const list = $("#payment-list");
  list.innerHTML = "";
  const visible = payments.filter((p) => activeStatus === "All" || p.status === activeStatus);

  visible.forEach((payment) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `<h3>${payment.crop} sale</h3>
      <p>Buyer: ${payment.buyer}</p><p>Quantity: ${payment.quantity}</p>
      <p class="price">₹${payment.amount.toLocaleString("en-IN")}</p>
      <p class="status ${payment.status}">${payment.status}</p>`;

    if (nextStatus[payment.status]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = `Mark as ${nextStatus[payment.status]}`;
      button.addEventListener("click", () => {
        payment.status = nextStatus[payment.status];
        renderPayments();
      });
      card.append(document.createElement("br"), button);
    }
    list.appendChild(card);
  });
  $("#no-payments").hidden = visible.length > 0;
}

$$(".status-filter").forEach((button) => {
  button.addEventListener("click", () => {
    activeStatus = button.dataset.status;
    $$(".status-filter").forEach((b) => b.classList.toggle("selected", b === button));
    renderPayments();
  });
});
renderPayments();
}

