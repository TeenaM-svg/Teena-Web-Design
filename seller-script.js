// Seller interface functionality
const currentUser = JSON.parse(localStorage.getItem("currentUser"))
const businesses = JSON.parse(localStorage.getItem("businesses") || "[]")
let products = JSON.parse(localStorage.getItem("products") || "[]")
const orders = JSON.parse(localStorage.getItem("orders") || "[]")
const notifications = JSON.parse(localStorage.getItem("notifications") || "[]")

// AI-powered features
class AIInventoryManager {
  constructor() {
    this.demandPatterns = {}
    this.seasonalTrends = {}
    this.priceOptimization = {}
  }

  // Demand forecasting using simple ML-like algorithm
  forecastDemand(productId, days = 30) {
    const product = products.find((p) => p.id === productId)
    if (!product || !product.salesHistory) return 0

    const salesHistory = product.salesHistory
    const recentSales = salesHistory.slice(-7) // Last 7 days
    const avgDailySales = recentSales.reduce((sum, day) => sum + day.sales, 0) / recentSales.length

    // Simple trend calculation
    const trend = this.calculateTrend(salesHistory)
    const seasonalFactor = this.getSeasonalFactor(product.category)

    return Math.round(avgDailySales * days * (1 + trend) * seasonalFactor)
  }

  calculateTrend(salesHistory) {
    if (salesHistory.length < 2) return 0

    const recent = salesHistory.slice(-7)
    const previous = salesHistory.slice(-14, -7)

    const recentAvg = recent.reduce((sum, day) => sum + day.sales, 0) / recent.length
    const previousAvg = previous.reduce((sum, day) => sum + day.sales, 0) / previous.length

    return previousAvg > 0 ? (recentAvg - previousAvg) / previousAvg : 0
  }

  getSeasonalFactor(category) {
    const month = new Date().getMonth()
    const seasonalFactors = {
      fashion: [0.8, 0.9, 1.1, 1.2, 1.3, 1.1, 0.9, 0.8, 1.0, 1.2, 1.4, 1.5],
      perfumes: [0.9, 1.3, 1.1, 1.0, 1.2, 1.0, 0.8, 0.9, 1.0, 1.1, 1.3, 1.6],
      tech: [1.0, 1.0, 1.1, 1.0, 1.0, 1.0, 1.2, 1.1, 1.0, 1.0, 1.3, 1.4],
      gifts: [0.8, 1.2, 1.0, 1.1, 1.3, 1.0, 0.9, 0.8, 1.0, 1.1, 1.2, 2.0],
    }

    return seasonalFactors[category] ? seasonalFactors[category][month] : 1.0
  }

  // Price optimization
  optimizePrice(productId) {
    const product = products.find((p) => p.id === productId)
    if (!product) return product.price

    const demandForecast = this.forecastDemand(productId)
    const currentStock = product.stock
    const competitorPrices = this.getCompetitorPrices(product.category)

    // Simple price optimization algorithm
    let optimizedPrice = product.price

    // Increase price if demand is high and stock is low
    if (demandForecast > currentStock * 0.8) {
      optimizedPrice *= 1.1
    }

    // Decrease price if stock is high and demand is low
    if (currentStock > demandForecast * 2) {
      optimizedPrice *= 0.95
    }

    // Consider competitor pricing
    const avgCompetitorPrice = competitorPrices.reduce((sum, price) => sum + price, 0) / competitorPrices.length
    if (optimizedPrice > avgCompetitorPrice * 1.2) {
      optimizedPrice = avgCompetitorPrice * 1.15
    }

    return Math.round(optimizedPrice * 100) / 100
  }

  getCompetitorPrices(category) {
    // Simulate competitor pricing data
    const basePrices = {
      fashion: [25, 45, 65, 85, 120],
      perfumes: [35, 55, 75, 95, 150],
      tech: [50, 100, 200, 350, 500],
      gifts: [15, 30, 50, 80, 120],
    }

    return basePrices[category] || [50, 75, 100]
  }

  // Stock level recommendations
  getStockRecommendation(productId) {
    const product = products.find((p) => p.id === productId)
    if (!product) return "Unknown"

    const demandForecast = this.forecastDemand(productId, 30)
    const currentStock = product.stock
    const leadTime = product.leadTime || 7 // days

    const safetyStock = Math.ceil(demandForecast * 0.2) // 20% safety stock
    const reorderPoint = Math.ceil((demandForecast / 30) * leadTime) + safetyStock

    if (currentStock <= reorderPoint) {
      return "Reorder Now"
    } else if (currentStock <= reorderPoint * 1.5) {
      return "Monitor Closely"
    } else {
      return "Optimal"
    }
  }
}

// Initialize AI manager
const aiManager = new AIInventoryManager()

// Real-time notification system
class NotificationManager {
  constructor() {
    this.notifications = JSON.parse(localStorage.getItem("notifications") || "[]")
    this.isVisible = false
  }

  addNotification(type, title, message, data = {}) {
    const notification = {
      id: Date.now(),
      type,
      title,
      message,
      data,
      timestamp: new Date().toISOString(),
      read: false,
    }

    this.notifications.unshift(notification)
    this.saveNotifications()
    this.updateNotificationUI()
    this.showToast(notification)

    // Simulate real-time updates
    if (type === "order") {
      this.updateOrderStats()
    }
  }

  markAsRead(notificationId) {
    const notification = this.notifications.find((n) => n.id === notificationId)
    if (notification) {
      notification.read = true
      this.saveNotifications()
      this.updateNotificationUI()
    }
  }

  saveNotifications() {
    localStorage.setItem("notifications", JSON.stringify(this.notifications))
  }

  updateNotificationUI() {
    const unreadCount = this.notifications.filter((n) => !n.read).length
    const countElement = document.querySelector(".notification-count")
    if (countElement) {
      countElement.textContent = unreadCount
      countElement.style.display = unreadCount > 0 ? "block" : "none"
    }
  }

  showToast(notification) {
    const toast = document.createElement("div")
    toast.className = `notification ${notification.type} show`
    toast.innerHTML = `
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
            </div>
        `

    document.body.appendChild(toast)

    setTimeout(() => {
      toast.classList.remove("show")
      setTimeout(() => {
        document.body.removeChild(toast)
      }, 300)
    }, 5000)
  }

  toggleNotificationPanel() {
    const panel = document.getElementById("notificationPanel")
    if (!panel) {
      this.createNotificationPanel()
    } else {
      panel.style.display = panel.style.display === "none" ? "block" : "none"
    }
  }

  createNotificationPanel() {
    const panel = document.createElement("div")
    panel.id = "notificationPanel"
    panel.className = "notification-panel show"

    panel.innerHTML = `
            <div class="notification-header">
                <h4>Notifications</h4>
                <button onclick="notificationManager.toggleNotificationPanel()">×</button>
            </div>
            <div class="notification-list">
                ${this.notifications
                  .slice(0, 10)
                  .map(
                    (n) => `
                    <div class="notification-item ${n.read ? "" : "unread"}" onclick="notificationManager.markAsRead(${n.id})">
                        <div class="notification-content">
                            <div class="notification-icon ${n.type}">
                                ${this.getNotificationIcon(n.type)}
                            </div>
                            <div class="notification-text">
                                <h5>${n.title}</h5>
                                <p>${n.message}</p>
                                <div class="notification-time">${this.formatTime(n.timestamp)}</div>
                            </div>
                        </div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `

    document.body.appendChild(panel)
  }

  getNotificationIcon(type) {
    const icons = {
      order: "🛍️",
      message: "💬",
      inventory: "📦",
      payment: "💳",
      system: "⚙️",
    }
    return icons[type] || "📢"
  }

  formatTime(timestamp) {
    const now = new Date()
    const time = new Date(timestamp)
    const diff = now - time

    if (diff < 60000) return "Just now"
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return `${Math.floor(diff / 86400000)}d ago`
  }

  updateOrderStats() {
    // Simulate order statistics update
    const totalOrders = document.getElementById("totalOrders")
    const totalRevenue = document.getElementById("totalRevenue")

    if (totalOrders) {
      const currentOrders = Number.parseInt(totalOrders.textContent) || 0
      totalOrders.textContent = currentOrders + 1
    }

    if (totalRevenue) {
      const currentRevenue = Number.parseFloat(totalRevenue.textContent.replace("$", "")) || 0
      const newRevenue = currentRevenue + Math.floor(Math.random() * 100) + 50
      totalRevenue.textContent = `$${newRevenue}`
    }
  }
}

// Initialize notification manager
const notificationManager = new NotificationManager()

// Payment integration
class PaymentProcessor {
  constructor() {
    this.apiKey = "demo_key" // In production, this would be secure
    this.supportedMethods = ["card", "paypal", "apple_pay", "google_pay"]
  }

  async processPayment(paymentData) {
    // Simulate payment processing
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 95% success rate
        if (Math.random() > 0.05) {
          const transactionId = "txn_" + Date.now()
          resolve({
            success: true,
            transactionId,
            amount: paymentData.amount,
            method: paymentData.method,
            timestamp: new Date().toISOString(),
          })
        } else {
          reject({
            success: false,
            error: "Payment failed. Please try again.",
            code: "PAYMENT_DECLINED",
          })
        }
      }, 2000)
    })
  }

  showPaymentModal(amount, description, onSuccess, onError) {
    const modal = document.createElement("div")
    modal.className = "payment-modal"
    modal.innerHTML = `
            <div class="payment-content">
                <div class="payment-header">
                    <h3>Complete Payment</h3>
                    <div class="payment-amount">$${amount}</div>
                    <p>${description}</p>
                </div>
                <form class="payment-form" onsubmit="return false;">
                    <input type="text" class="card-input" placeholder="Card Number" maxlength="19" required>
                    <div class="card-row">
                        <input type="text" class="card-input" placeholder="MM/YY" maxlength="5" required>
                        <input type="text" class="card-input" placeholder="CVC" maxlength="4" required>
                    </div>
                    <input type="text" class="card-input" placeholder="Cardholder Name" required>
                    <div class="payment-buttons">
                        <button type="button" class="btn-cancel" onclick="this.closest('.payment-modal').remove()">Cancel</button>
                        <button type="submit" class="btn-pay">Pay $${amount}</button>
                    </div>
                </form>
            </div>
        `

    // Add card number formatting
    const cardInput = modal.querySelector('input[placeholder="Card Number"]')
    cardInput.addEventListener("input", (e) => {
      const value = e.target.value.replace(/\s/g, "").replace(/[^0-9]/gi, "")
      const formattedValue = value.match(/.{1,4}/g)?.join(" ") || value
      e.target.value = formattedValue
    })

    // Add expiry formatting
    const expiryInput = modal.querySelector('input[placeholder="MM/YY"]')
    expiryInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "")
      if (value.length >= 2) {
        value = value.substring(0, 2) + "/" + value.substring(2, 4)
      }
      e.target.value = value
    })

    // Handle form submission
    const form = modal.querySelector(".payment-form")
    form.addEventListener("submit", async (e) => {
      e.preventDefault()
      const payButton = modal.querySelector(".btn-pay")
      const originalText = payButton.textContent

      payButton.textContent = "Processing..."
      payButton.disabled = true

      try {
        const result = await this.processPayment({
          amount,
          method: "card",
          cardNumber: cardInput.value,
        })

        modal.remove()
        onSuccess(result)
      } catch (error) {
        payButton.textContent = originalText
        payButton.disabled = false
        onError(error)
      }
    })

    document.body.appendChild(modal)
  }
}

// Initialize payment processor
const paymentProcessor = new PaymentProcessor()

// Seller interface functions
function showAddProductModal() {
  document.getElementById("addProductModal").style.display = "flex"
}

function closeAddProductModal() {
  document.getElementById("addProductModal").style.display = "none"
  document.getElementById("addProductForm").reset()
}

function addProduct(event) {
  event.preventDefault()

  const productData = {
    id: Date.now(),
    name: document.getElementById("productName").value,
    category: document.getElementById("productCategory").value,
    description: document.getElementById("productDescription").value,
    price: Number.parseFloat(document.getElementById("productPrice").value),
    stock: Number.parseInt(document.getElementById("productStock").value),
    tags: document
      .getElementById("productTags")
      .value.split(",")
      .map((tag) => tag.trim()),
    businessEmail: currentUser.email,
    dateAdded: new Date().toISOString(),
    salesHistory: [], // For AI analysis
    leadTime: 7, // Default lead time
  }

  // Handle image upload
  const imageFile = document.getElementById("productImage").files[0]
  if (imageFile) {
    const reader = new FileReader()
    reader.onload = (e) => {
      productData.image = e.target.result
      saveProduct(productData)
    }
    reader.readAsDataURL(imageFile)
  } else {
    saveProduct(productData)
  }
}

function saveProduct(productData) {
  // Add to products array
  products.push(productData)
  localStorage.setItem("products", JSON.stringify(products))

  // Update current user's products
  if (!currentUser.products) currentUser.products = []
  currentUser.products.push(productData)
  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  // Update businesses array
  const businessIndex = businesses.findIndex((b) => b.email === currentUser.email)
  if (businessIndex !== -1) {
    businesses[businessIndex] = currentUser
    localStorage.setItem("businesses", JSON.stringify(businesses))
  }

  // Close modal and refresh inventory
  closeAddProductModal()
  loadInventory()

  // Show success notification
  notificationManager.addNotification(
    "inventory",
    "Product Added",
    `${productData.name} has been added to your inventory`,
    { productId: productData.id },
  )

  // Update stats
  updateDashboardStats()
}

function loadInventory() {
  const inventoryGrid = document.getElementById("inventoryGrid")
  if (!inventoryGrid) return

  const userProducts = products.filter((p) => p.businessEmail === currentUser.email)

  if (userProducts.length === 0) {
    inventoryGrid.innerHTML = `
            <div class="empty-state">
                <h3>No products yet</h3>
                <p>Add your first product to get started</p>
                <button class="btn-primary" onclick="showAddProductModal()">Add Product</button>
            </div>
        `
    return
  }

  inventoryGrid.innerHTML = userProducts
    .map(
      (product) => `
        <div class="inventory-item">
            <div class="inventory-item-header">
                <h4>${product.name}</h4>
                <div class="inventory-item-actions">
                    <button class="action-btn edit" onclick="editProduct(${product.id})" title="Edit">
                        ✏️
                    </button>
                    <button class="action-btn delete" onclick="deleteProduct(${product.id})" title="Delete">
                        🗑️
                    </button>
                </div>
            </div>
            ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">` : ""}
            <div class="inventory-item-details">
                <p><strong>Category:</strong> ${product.category}</p>
                <p><strong>Description:</strong> ${product.description}</p>
                <p><strong>Tags:</strong> ${product.tags.join(", ")}</p>
            </div>
            <div class="inventory-item-footer">
                <div class="price">$${product.price}</div>
                <div class="stock ${product.stock < 10 ? "low" : ""}">
                    Stock: ${product.stock}
                    <div class="ai-recommendation">
                        ${aiManager.getStockRecommendation(product.id)}
                    </div>
                </div>
            </div>
            <div class="ai-insights">
                <div class="demand-forecast">
                    <small>30-day forecast: ${aiManager.forecastDemand(product.id)} units</small>
                </div>
                <div class="price-optimization">
                    <small>Optimized price: $${aiManager.optimizePrice(product.id)}</small>
                </div>
            </div>
        </div>
    `,
    )
    .join("")
}

function editProduct(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  // Pre-fill the form with existing data
  document.getElementById("productName").value = product.name
  document.getElementById("productCategory").value = product.category
  document.getElementById("productDescription").value = product.description
  document.getElementById("productPrice").value = product.price
  document.getElementById("productStock").value = product.stock
  document.getElementById("productTags").value = product.tags.join(", ")

  // Change form submission to update instead of add
  const form = document.getElementById("addProductForm")
  form.onsubmit = (e) => updateProduct(e, productId)

  // Change modal title
  document.querySelector("#addProductModal .modal-header h3").textContent = "Edit Product"
  document.querySelector("#addProductModal .btn-primary").textContent = "Update Product"

  showAddProductModal()
}

function updateProduct(event, productId) {
  event.preventDefault()

  const productIndex = products.findIndex((p) => p.id === productId)
  if (productIndex === -1) return

  // Update product data
  products[productIndex] = {
    ...products[productIndex],
    name: document.getElementById("productName").value,
    category: document.getElementById("productCategory").value,
    description: document.getElementById("productDescription").value,
    price: Number.parseFloat(document.getElementById("productPrice").value),
    stock: Number.parseInt(document.getElementById("productStock").value),
    tags: document
      .getElementById("productTags")
      .value.split(",")
      .map((tag) => tag.trim()),
    lastUpdated: new Date().toISOString(),
  }

  // Handle image update
  const imageFile = document.getElementById("productImage").files[0]
  if (imageFile) {
    const reader = new FileReader()
    reader.onload = (e) => {
      products[productIndex].image = e.target.result
      finishProductUpdate(productId)
    }
    reader.readAsDataURL(imageFile)
  } else {
    finishProductUpdate(productId)
  }
}

function finishProductUpdate(productId) {
  localStorage.setItem("products", JSON.stringify(products))

  // Update current user's products
  const userProductIndex = currentUser.products.findIndex((p) => p.id === productId)
  if (userProductIndex !== -1) {
    currentUser.products[userProductIndex] = products.find((p) => p.id === productId)
    localStorage.setItem("currentUser", JSON.stringify(currentUser))
  }

  // Reset form
  const form = document.getElementById("addProductForm")
  form.onsubmit = addProduct
  document.querySelector("#addProductModal .modal-header h3").textContent = "Add New Product"
  document.querySelector("#addProductModal .btn-primary").textContent = "Add Product"

  closeAddProductModal()
  loadInventory()

  notificationManager.addNotification("inventory", "Product Updated", `Product has been successfully updated`, {
    productId,
  })
}

function deleteProduct(productId) {
  if (!confirm("Are you sure you want to delete this product?")) return

  // Remove from products array
  products = products.filter((p) => p.id !== productId)
  localStorage.setItem("products", JSON.stringify(products))

  // Remove from current user's products
  currentUser.products = currentUser.products.filter((p) => p.id !== productId)
  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  // Update businesses array
  const businessIndex = businesses.findIndex((b) => b.email === currentUser.email)
  if (businessIndex !== -1) {
    businesses[businessIndex] = currentUser
    localStorage.setItem("businesses", JSON.stringify(businesses))
  }

  loadInventory()
  updateDashboardStats()

  notificationManager.addNotification("inventory", "Product Deleted", "Product has been removed from your inventory")
}

function loadBusinessCommunity() {
  const businessGrid = document.getElementById("businessGrid")
  if (!businessGrid) return

  const otherBusinesses = businesses.filter((b) => b.email !== currentUser.email)

  if (otherBusinesses.length === 0) {
    businessGrid.innerHTML = `
            <div class="empty-state">
                <h3>No other businesses yet</h3>
                <p>Be the first to join the community!</p>
            </div>
        `
    return
  }

  businessGrid.innerHTML = otherBusinesses
    .map(
      (business) => `
        <div class="business-card">
            <div class="business-header">
                ${business.logo ? `<img src="${business.logo}" alt="${business.businessName}" class="business-logo">` : '<div class="business-logo"></div>'}
                <div class="business-info">
                    <h4>${business.businessName}</h4>
                    <div class="business-category">${business.category}</div>
                </div>
            </div>
            <div class="business-description">
                ${business.description}
            </div>
            <div class="business-contact">
                <div class="contact-item">
                    <span>📧</span> ${business.email}
                </div>
                <div class="contact-item">
                    <span>📞</span> ${business.phone}
                </div>
                <div class="contact-item">
                    <span>📍</span> ${business.address}
                </div>
                <div class="contact-item">
                    <span>📦</span> ${business.products ? business.products.length : 0} products
                </div>
            </div>
            <div class="business-actions">
                <button class="btn-secondary" onclick="contactBusiness('${business.email}')">
                    Contact Business
                </button>
                <button class="btn-secondary" onclick="viewBusinessProducts('${business.email}')">
                    View Products
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

function filterBusinesses() {
  const categoryFilter = document.getElementById("categoryFilter").value
  const filteredBusinesses = categoryFilter
    ? businesses.filter((b) => b.category === categoryFilter && b.email !== currentUser.email)
    : businesses.filter((b) => b.email !== currentUser.email)

  const businessGrid = document.getElementById("businessGrid")
  businessGrid.innerHTML = filteredBusinesses
    .map(
      (business) => `
        <div class="business-card">
            <div class="business-header">
                ${business.logo ? `<img src="${business.logo}" alt="${business.businessName}" class="business-logo">` : '<div class="business-logo"></div>'}
                <div class="business-info">
                    <h4>${business.businessName}</h4>
                    <div class="business-category">${business.category}</div>
                </div>
            </div>
            <div class="business-description">
                ${business.description}
            </div>
            <div class="business-contact">
                <div class="contact-item">
                    <span>📧</span> ${business.email}
                </div>
                <div class="contact-item">
                    <span>📞</span> ${business.phone}
                </div>
                <div class="contact-item">
                    <span>📍</span> ${business.address}
                </div>
                <div class="contact-item">
                    <span>📦</span> ${business.products ? business.products.length : 0} products
                </div>
            </div>
            <div class="business-actions">
                <button class="btn-secondary" onclick="contactBusiness('${business.email}')">
                    Contact Business
                </button>
                <button class="btn-secondary" onclick="viewBusinessProducts('${business.email}')">
                    View Products
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

function searchBusinesses() {
  const searchTerm = document.getElementById("searchBusinesses").value.toLowerCase()
  const filteredBusinesses = businesses.filter(
    (b) =>
      b.email !== currentUser.email &&
      (b.businessName.toLowerCase().includes(searchTerm) ||
        b.description.toLowerCase().includes(searchTerm) ||
        b.category.toLowerCase().includes(searchTerm)),
  )

  const businessGrid = document.getElementById("businessGrid")
  businessGrid.innerHTML = filteredBusinesses
    .map(
      (business) => `
        <div class="business-card">
            <div class="business-header">
                ${business.logo ? `<img src="${business.logo}" alt="${business.businessName}" class="business-logo">` : '<div class="business-logo"></div>'}
                <div class="business-info">
                    <h4>${business.businessName}</h4>
                    <div class="business-category">${business.category}</div>
                </div>
            </div>
            <div class="business-description">
                ${business.description}
            </div>
            <div class="business-contact">
                <div class="contact-item">
                    <span>📧</span> ${business.email}
                </div>
                <div class="contact-item">
                    <span>📞</span> ${business.phone}
                </div>
                <div class="contact-item">
                    <span>📍</span> ${business.address}
                </div>
                <div class="contact-item">
                    <span>📦</span> ${business.products ? business.products.length : 0} products
                </div>
            </div>
            <div class="business-actions">
                <button class="btn-secondary" onclick="contactBusiness('${business.email}')">
                    Contact Business
                </button>
                <button class="btn-secondary" onclick="viewBusinessProducts('${business.email}')">
                    View Products
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

function contactBusiness(businessEmail) {
  const business = businesses.find((b) => b.email === businessEmail)
  if (!business) return

  const message = `Hi ${business.businessName}! I'm ${currentUser.businessName} and I'm interested in potentially collaborating or purchasing products from your business. Could we discuss this further?`

  const modal = document.createElement("div")
  modal.className = "contact-modal"
  modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Contact ${business.businessName}</h3>
                <button class="close-modal" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="business-contact-info">
                    <p><strong>Business:</strong> ${business.businessName}</p>
                    <p><strong>Email:</strong> ${business.email}</p>
                    <p><strong>Phone:</strong> ${business.phone}</p>
                    <p><strong>Address:</strong> ${business.address}</p>
                </div>
                <div class="contact-message">
                    <h4>Your Message:</h4>
                    <textarea id="contactMessage" rows="4" style="width: 100%; padding: 1rem; border: 1px solid #d1d5db; border-radius: 8px;">${message}</textarea>
                </div>
                <div class="contact-actions">
                    <a href="mailto:${business.email}?subject=Business Inquiry from ${currentUser.businessName}&body=${encodeURIComponent(message)}" class="btn-primary">Send Email</a>
                    <a href="tel:${business.phone}" class="btn-secondary">Call Now</a>
                </div>
            </div>
        </div>
    `
  document.body.appendChild(modal)
}

function viewBusinessProducts(businessEmail) {
  const business = businesses.find((b) => b.email === businessEmail)
  if (!business || !business.products) return

  const modal = document.createElement("div")
  modal.className = "contact-modal"
  modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h3>${business.businessName} - Products</h3>
                <button class="close-modal" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="products-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                    ${business.products
                      .map(
                        (product) => `
                        <div class="product-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem;">
                            ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 4px; margin-bottom: 0.5rem;">` : ""}
                            <h5 style="margin: 0 0 0.5rem 0; color: #374151;">${product.name}</h5>
                            <p style="margin: 0 0 0.5rem 0; color: #6b7280; font-size: 0.9rem;">${product.description}</p>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-weight: 600; color: #059669;">$${product.price}</span>
                                <span style="font-size: 0.8rem; color: #6b7280;">Stock: ${product.stock}</span>
                            </div>
                            <button class="btn-primary" style="width: 100%; margin-top: 0.5rem; padding: 0.5rem;" onclick="requestProduct(${product.id}, '${businessEmail}')">
                                Request Quote
                            </button>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            </div>
        </div>
    `
  document.body.appendChild(modal)
}

function requestProduct(productId, businessEmail) {
  const product = products.find((p) => p.id === productId)
  const business = businesses.find((b) => b.email === businessEmail)

  if (!product || !business) return

  // Show payment modal for product purchase
  paymentProcessor.showPaymentModal(
    product.price,
    `Purchase ${product.name} from ${business.businessName}`,
    (result) => {
      // Payment successful
      notificationManager.addNotification(
        "order",
        "Payment Successful",
        `Your payment of $${result.amount} has been processed. Transaction ID: ${result.transactionId}`,
      )

      // Create order
      const order = {
        id: Date.now(),
        productId: product.id,
        buyerEmail: currentUser.email,
        sellerEmail: businessEmail,
        amount: result.amount,
        transactionId: result.transactionId,
        status: "paid",
        timestamp: new Date().toISOString(),
      }

      orders.push(order)
      localStorage.setItem("orders", JSON.stringify(orders))

      // Notify seller
      setTimeout(() => {
        notificationManager.addNotification(
          "order",
          "New Order Received",
          `${currentUser.businessName} has purchased ${product.name} for $${product.price}`,
        )
      }, 1000)

      // Close product modal
      document.querySelector(".contact-modal").remove()
    },
    (error) => {
      // Payment failed
      notificationManager.addNotification("payment", "Payment Failed", error.error || "Payment could not be processed")
    },
  )
}

function updateDashboardStats() {
  const userProducts = products.filter((p) => p.businessEmail === currentUser.email)
  const userOrders = orders.filter((o) => o.sellerEmail === currentUser.email)
  const totalRevenue = userOrders.reduce((sum, order) => sum + order.amount, 0)

  document.getElementById("totalProducts").textContent = userProducts.length
  document.getElementById("totalOrders").textContent = userOrders.length
  document.getElementById("totalRevenue").textContent = `$${totalRevenue}`

  // Update business name display
  document.getElementById("businessNameDisplay").textContent = currentUser.businessName
}

// Simulate real-time updates
function simulateRealTimeUpdates() {
  setInterval(() => {
    // Simulate random notifications
    const notificationTypes = [
      {
        type: "order",
        title: "New Order",
        message: "You have received a new order for your product",
      },
      {
        type: "message",
        title: "New Message",
        message: "A customer has sent you a message",
      },
      {
        type: "inventory",
        title: "Low Stock Alert",
        message: "Some of your products are running low on stock",
      },
    ]

    if (Math.random() > 0.7) {
      // 30% chance every interval
      const randomNotification = notificationTypes[Math.floor(Math.random() * notificationTypes.length)]
      notificationManager.addNotification(randomNotification.type, randomNotification.title, randomNotification.message)
    }
  }, 30000) // Every 30 seconds
}

// Initialize seller interface
document.addEventListener("DOMContentLoaded", () => {
  updateDashboardStats()
  loadInventory()
  loadBusinessCommunity()
  notificationManager.updateNotificationUI()

  // Start real-time updates simulation
  simulateRealTimeUpdates()

  // Add notification panel toggle
  const notificationBtn = document.querySelector(".notification-btn")
  if (notificationBtn) {
    notificationBtn.addEventListener("click", () => {
      notificationManager.toggleNotificationPanel()
    })
  }

  // Add some demo notifications
  setTimeout(() => {
    notificationManager.addNotification(
      "system",
      "Welcome to Aromatech!",
      "Your seller account has been successfully set up. Start adding products to your inventory.",
    )
  }, 2000)
})

// Navigation functionality
function showSection(sectionId) {
  // Hide all sections
  const sections = document.querySelectorAll(".seller-main > section")
  sections.forEach((section) => {
    section.style.display = "none"
  })

  // Show selected section
  const targetSection = document.getElementById(sectionId)
  if (targetSection) {
    targetSection.style.display = "block"
  }

  // Update navigation active state
  const navLinks = document.querySelectorAll(".nav-menu a")
  navLinks.forEach((link) => {
    link.classList.remove("active")
  })

  const activeLink = document.querySelector(`a[href="#${sectionId}"]`)
  if (activeLink) {
    activeLink.classList.add("active")
  }
}

// Add click handlers for navigation
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-menu a")
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault()
      const sectionId = link.getAttribute("href").substring(1)
      showSection(sectionId)
    })
  })

  // Show dashboard by default
  showSection("dashboard")
})
