
// Product data
const products = [
    { id: 1, name: "Wireless Headphones", price: 799, category: "Electronics", image: "🎧" },
    { id: 2, name: "Smart Watch", price: 1299, category: "Electronics", image: "⌚" },
    { id: 3, name: "Backpack", price: 599, category: "Accessories", image: "🎒" },
    { id: 4, name: "Coffee Mug", price: 199, category: "Home", image: "☕" },
    { id: 5, name: "Running Shoes", price: 1499, category: "Fashion", image: "👟" },
    { id: 6, name: "Sunglasses", price: 499, category: "Fashion", image: "🕶️" },
    { id: 7, name: "Desk Lamp", price: 699, category: "Home", image: "💡" },
    { id: 8, name: "Water Bottle", price: 299, category: "Accessories", image: "🧴" }
];

// Cart state: product ID -> quantity
let cart = {};

// HTML elements
const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const grandTotalElement = document.getElementById("grand-total");
const checkoutButton = document.getElementById("checkout-btn");
const checkoutDialog = document.getElementById("checkout-dialog");
const orderSummary = document.getElementById("order-summary");

// Format prices in Indian Rupees
function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Save cart
function saveCart() {
    try {
        localStorage.setItem("miniShopCart", JSON.stringify(cart));
    } catch (error) {
        console.error("Unable to save cart:", error);
    }
}

// Load cart
function loadCart() {
    try {
        const savedCart = localStorage.getItem("miniShopCart");

        if (!savedCart) return;

        const parsedCart = JSON.parse(savedCart);

        if (
            parsedCart &&
            typeof parsedCart === "object" &&
            !Array.isArray(parsedCart)
        ) {
            products.forEach(product => {
                const quantity = parsedCart[product.id];

                if (
                    Number.isInteger(quantity) &&
                    quantity > 0 &&
                    quantity <= 1000
                ) {
                    cart[product.id] = quantity;
                }
            });
        }
    } catch (error) {
        cart = {};
        localStorage.removeItem("miniShopCart");
    }
}

// Render product catalogue from data
function renderProducts() {
    productList.textContent = "";

    products.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.image;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = formatMoney(product.price);

        const button = document.createElement("button");
        button.textContent = "Add to Cart";
        button.dataset.id = product.id;
        button.className = "add-btn";

        card.append(image, name, category, price, button);
        productList.appendChild(card);
    });
}

// Add product to cart
function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();
    renderCart();
}

// Change product quantity
function changeQuantity(id, delta) {
    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        removeItem(id);
        return;
    }

    saveCart();
    renderCart();
}

// Remove product
function removeItem(id) {
    delete cart[id];

    saveCart();
    renderCart();
}

// Calculate subtotal using reduce
function calculateSubtotal() {
    return Object.entries(cart).reduce((total, [id, quantity]) => {
        const product = products.find(item => item.id === Number(id));

        return total + (product ? product.price * quantity : 0);
    }, 0);
}

// Render cart
function renderCart() {
    cartItems.textContent = "";

    const entries = Object.entries(cart);
    const itemCount = entries.reduce(
        (total, [, quantity]) => total + quantity, 0
    );

    cartCount.textContent = itemCount;

    if (entries.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Your cart is empty. Add some products!";
        cartItems.appendChild(message);
    }

    entries.forEach(([id, quantity]) => {
        const product = products.find(item => item.id === Number(id));

        if (!product) return;

        const item = document.createElement("div");
        item.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const lineTotal = document.createElement("p");
        lineTotal.textContent = formatMoney(product.price * quantity);

        details.append(name, lineTotal);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "−";
        decrease.dataset.id = id;
        decrease.dataset.action = "decrease";
        decrease.setAttribute("aria-label", "Decrease quantity");

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.dataset.id = id;
        increase.dataset.action = "increase";
        increase.setAttribute("aria-label", "Increase quantity");

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.className = "remove-btn";
        remove.dataset.id = id;
        remove.dataset.action = "remove";

        controls.append(decrease, quantityText, increase, remove);
        item.append(details, controls);
        cartItems.appendChild(item);
    });

    const subtotal = calculateSubtotal();
    const delivery = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 49;
    const grandTotal = subtotal + delivery;

    subtotalElement.textContent = formatMoney(subtotal);
    deliveryElement.textContent =
        delivery === 0 && subtotal > 0 ? "FREE" : formatMoney(delivery);

    grandTotalElement.textContent = formatMoney(grandTotal);

    checkoutButton.disabled = itemCount === 0;
}

// Handle Add to Cart clicks
productList.addEventListener("click", function(event) {
    const button = event.target.closest(".add-btn");

    if (!button) return;

    addToCart(Number(button.dataset.id));
});

// Handle cart quantity and remove clicks
cartItems.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") {
        changeQuantity(id, 1);
    } else if (action === "decrease") {
        changeQuantity(id, -1);
    } else if (action === "remove") {
        removeItem(id);
    }
});

// Checkout preview
checkoutButton.addEventListener("click", function() {
    if (Object.keys(cart).length === 0) return;

    orderSummary.textContent = "";

    Object.entries(cart).forEach(([id, quantity]) => {
        const product = products.find(item => item.id === Number(id));

        if (!product) return;

        const line = document.createElement("p");
        line.textContent =
            `${product.name} × ${quantity} = ${formatMoney(product.price * quantity)}`;

        orderSummary.appendChild(line);
    });

    const subtotal = calculateSubtotal();
    const delivery = subtotal >= 999 ? 0 : 49;
    const total = subtotal + delivery;

    const subtotalLine = document.createElement("p");
    subtotalLine.textContent = `Subtotal: ${formatMoney(subtotal)}`;

    const deliveryLine = document.createElement("p");
    deliveryLine.textContent =
        `Delivery: ${delivery === 0 ? "FREE" : formatMoney(delivery)}`;

    const totalLine = document.createElement("h3");
    totalLine.textContent = `Grand Total: ${formatMoney(total)}`;

    orderSummary.append(subtotalLine, deliveryLine, totalLine);

    checkoutDialog.showModal();
});

// Close checkout preview
document.getElementById("close-dialog").addEventListener("click", function() {
    checkoutDialog.close();
});

// Start application
loadCart();
renderProducts();
renderCart();
          
