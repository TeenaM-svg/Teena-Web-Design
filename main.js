// Global variables
let currentUser = null
let userType = null
const businesses = []
const products = []

// User type selection
function selectUserType(type) {
  userType = type
  document.getElementById("landingPage").style.display = "none"
  document.getElementById("registrationPage").style.display = "block"

  if (type === "buyer") {
    document.getElementById("buyerRegistration").style.display = "block"
    document.getElementById("sellerRegistration").style.display = "none"
  } else {
    document.getElementById("sellerRegistration").style.display = "block"
    document.getElementById("buyerRegistration").style.display = "none"
  }
}

// Go back to landing page
function goBack() {
  document.getElementById("registrationPage").style.display = "none"
  document.getElementById("landingPage").style.display = "block"
  userType = null
}

// Register buyer
function registerBuyer(event) {
  event.preventDefault()

  const buyerData = {
    name: document.getElementById("buyerName").value,
    email: document.getElementById("buyerEmail").value,
    phone: document.getElementById("buyerPhone").value,
    address: document.getElementById("buyerAddress").value,
    interests: Array.from(document.getElementById("buyerInterests").selectedOptions).map((option) => option.value),
    type: "buyer",
    registrationDate: new Date().toISOString(),
  }

  // Save to localStorage
  localStorage.setItem("currentUser", JSON.stringify(buyerData))
  currentUser = buyerData

  // Load buyer interface
  loadBuyerInterface()
}

// Register seller
function registerSeller(event) {
  event.preventDefault()

  const sellerData = {
    businessName: document.getElementById("businessName").value,
    ownerName: document.getElementById("ownerName").value,
    email: document.getElementById("businessEmail").value,
    phone: document.getElementById("businessPhone").value,
    address: document.getElementById("businessAddress").value,
    category: document.getElementById("businessCategory").value,
    description: document.getElementById("businessDescription").value,
    type: "seller",
    registrationDate: new Date().toISOString(),
    products: [],
    logo: null,
  }

  // Handle logo upload
  const logoFile = document.getElementById("businessLogo").files[0]
  if (logoFile) {
    const reader = new FileReader()
    reader.onload = (e) => {
      sellerData.logo = e.target.result
      saveSeller(sellerData)
    }
    reader.readAsDataURL(logoFile)
  } else {
    saveSeller(sellerData)
  }
}

function saveSeller(sellerData) {
  // Save to localStorage
  localStorage.setItem("currentUser", JSON.stringify(sellerData))
  currentUser = sellerData

  // Add to businesses list
  const existingBusinesses = JSON.parse(localStorage.getItem("businesses") || "[]")
  existingBusinesses.push(sellerData)
  localStorage.setItem("businesses", JSON.stringify(existingBusinesses))

  // Load seller interface
  loadSellerInterface()
}

// Load buyer interface
function loadBuyerInterface() {
  fetch("buyer-interface.html")
    .then((response) => response.text())
    .then((html) => {
      document.body.innerHTML = html
      loadScript("buyer-script.js")
    })
}

// Load seller interface
function loadSellerInterface() {
  fetch("seller-interface.html")
    .then((response) => response.text())
    .then((html) => {
      document.body.innerHTML = html
      loadScript("seller-script.js")
    })
}

// Load script dynamically
function loadScript(src) {
  const script = document.createElement("script")
  script.src = src
  document.head.appendChild(script)
}

// Check if user is already logged in
function checkExistingUser() {
  const savedUser = localStorage.getItem("currentUser")
  if (savedUser) {
    currentUser = JSON.parse(savedUser)
    if (currentUser.type === "buyer") {
      loadBuyerInterface()
    } else {
      loadSellerInterface()
    }
  }
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  checkExistingUser()
})

// Logout function
function logout() {
  localStorage.removeItem("currentUser")
  location.reload()
}
