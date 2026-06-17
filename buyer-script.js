// Buyer interface functionality
const currentUser = JSON.parse(localStorage.getItem("currentUser"))
let businesses = JSON.parse(localStorage.getItem("businesses") || "[]")
let allProducts = []

// Quiz functionality (enhanced from original)
let currentQuestion = 0
let quizAnswers = []

const questions = [
  {
    question: "How are you feeling today?",
    options: ["Energetic & Bold", "Calm & Peaceful", "Romantic & Dreamy", "Fresh & Clean"],
  },
  {
    question: "What's your ideal environment?",
    options: ["Urban & Modern", "Nature & Outdoors", "Cozy & Intimate", "Minimalist & Clean"],
  },
  {
    question: "Which scent family appeals to you?",
    options: ["Citrus & Zesty", "Floral & Sweet", "Woody & Warm", "Fresh & Aquatic"],
  },
]

// Enhanced perfume database with business matching
const perfumeDatabase = {
  "Energetic & Bold": {
    "Urban & Modern": {
      "Citrus & Zesty": "Electric Citrus Burst",
      "Floral & Sweet": "Metropolitan Rose",
      "Woody & Warm": "Urban Spice",
      "Fresh & Aquatic": "City Rain",
    },
    "Nature & Outdoors": {
      "Citrus & Zesty": "Wild Orange Adventure",
      "Floral & Sweet": "Wildflower Energy",
      "Woody & Warm": "Forest Fire",
      "Fresh & Aquatic": "Mountain Stream",
    },
    "Cozy & Intimate": {
      "Citrus & Zesty": "Warm Bergamot",
      "Floral & Sweet": "Passionate Peony",
      "Woody & Warm": "Fireside Amber",
      "Fresh & Aquatic": "Intimate Mist",
    },
    "Minimalist & Clean": {
      "Citrus & Zesty": "Pure Lemon",
      "Floral & Sweet": "Simple Jasmine",
      "Woody & Warm": "Clean Cedar",
      "Fresh & Aquatic": "Minimal Breeze",
    },
  },
  // ... (rest of the perfume database from previous code)
}

// TeenaAI Chatbot functionality
const chatHistory = []
let isTeenaAIOpen = false

function toggleTeenaAI() {
  const chatbot = document.getElementById("teenaAI")
  isTeenaAIOpen = !isTeenaAIOpen
  chatbot.style.display = isTeenaAIOpen ? "flex" : "none"

  if (isTeenaAIOpen && chatHistory.length === 1) {
    // Load initial data
    loadBusinessData()
  }
}

function handleChatInput(event) {
  if (event.key === "Enter") {
    sendMessage()
  }
}

function sendMessage() {
  const input = document.getElementById("chatInput")
  const message = input.value.trim()

  if (message) {
    addChatMessage(message, "user")
    input.value = ""

    // Process message with TeenaAI
    setTimeout(() => {
      processTeenaAIResponse(message)
    }, 1000)
  }
}

function addChatMessage(message, sender) {
  const messagesContainer = document.getElementById("chatMessages")
  const messageDiv = document.createElement("div")
  messageDiv.className = sender === "user" ? "user-message" : "bot-message"

  messageDiv.innerHTML = `
        <div class="message-content">
            ${message}
        </div>
    `

  messagesContainer.appendChild(messageDiv)
  messagesContainer.scrollTop = messagesContainer.scrollHeight

  chatHistory.push({ message, sender, timestamp: new Date() })
}

function processTeenaAIResponse(userMessage) {
  const lowerMessage = userMessage.toLowerCase()
  let response = ""

  // Search for products based on user query
  const searchResults = searchProducts(lowerMessage)

  if (searchResults.length > 0) {
    response = `I found ${searchResults.length} product(s) that match your search:\n\n`

    searchResults.slice(0, 3).forEach((result, index) => {
      const business = businesses.find((b) => b.email === result.businessEmail)
      response += `${index + 1}. **${result.name}** - $${result.price}\n`
      response += `   Business: ${business ? business.businessName : "Unknown"}\n`
      response += `   Description: ${result.description}\n`
      if (business) {
        response += `   Contact: ${business.email} | ${business.phone}\n`
      }
      response += "\n"
    })

    if (searchResults.length > 3) {
      response += `And ${searchResults.length - 3} more results available.`
    }
  } else {
    // Try to suggest alternatives
    response = `I couldn't find exact matches for "${userMessage}", but let me suggest some alternatives:\n\n`

    if (lowerMessage.includes("perfume") || lowerMessage.includes("fragrance")) {
      response += "🌸 Try our Perfume Quiz to find your perfect scent!\n"
      response += "💼 Check out our perfume businesses in the community.\n"
    } else if (lowerMessage.includes("fashion") || lowerMessage.includes("clothes")) {
      response += "👗 Browse our sustainable fashion category\n"
      response += "🌱 Many eco-friendly options available\n"
    } else if (lowerMessage.includes("tech") || lowerMessage.includes("electronics")) {
      response += "📱 Check our second-hand tech section\n"
      response += "💻 Quality refurbished electronics available\n"
    } else {
      response += "🔍 Try searching with different keywords\n"
      response += "📋 Browse our categories: Fashion, Tech, Perfumes, Gifts, Business Tools\n"
      response += "💬 Ask me about specific products or brands\n"
    }
  }

  addChatMessage(response, "bot")
}

function searchProducts(query) {
  const results = []

  allProducts.forEach((product) => {
    const searchText = `${product.name} ${product.description} ${product.tags || ""}`.toLowerCase()
    if (searchText.includes(query)) {
      results.push(product)
    }
  })

  return results.sort((a, b) => b.relevanceScore || 0 - a.relevanceScore || 0)
}

// Load business data and products
function loadBusinessData() {
  businesses = JSON.parse(localStorage.getItem("businesses") || "[]")
  allProducts = []

  businesses.forEach((business) => {
    if (business.products) {
      business.products.forEach((product) => {
        allProducts.push({
          ...product,
          businessEmail: business.email,
          businessName: business.businessName,
        })
      })
    }
  })

  // Update stats
  document.getElementById("businessCount").textContent = businesses.length
  document.getElementById("productCount").textContent = allProducts.length
}

// Quiz functionality (enhanced)
function nextQuestion(event) {
  const selectedOption = event.target.textContent
  quizAnswers.push(selectedOption)

  // Add visual feedback
  event.target.style.background = "#059669"
  event.target.style.color = "white"

  setTimeout(() => {
    currentQuestion++
    if (currentQuestion < questions.length) {
      updateQuizDisplay()
    } else {
      showQuizResult()
    }
  }, 500)
}

function updateQuizDisplay() {
  const progressFill = document.querySelector(".progress-fill")
  const progressText = document.querySelector(".progress-text")
  const questionElement = document.querySelector(".quiz-question h5")
  const optionsContainer = document.querySelector(".quiz-options")

  // Update progress
  const progress = ((currentQuestion + 1) / questions.length) * 100
  progressFill.style.width = progress + "%"
  progressText.textContent = `Question ${currentQuestion + 1} of ${questions.length}`

  // Update question and options
  questionElement.textContent = questions[currentQuestion].question
  optionsContainer.innerHTML = ""

  questions[currentQuestion].options.forEach((option) => {
    const button = document.createElement("button")
    button.className = "quiz-option"
    button.textContent = option
    button.onclick = nextQuestion
    optionsContainer.appendChild(button)
  })
}

function showQuizResult() {
  const quizQuestion = document.querySelector(".quiz-question")
  const quizResult = document.getElementById("quizResult")
  const perfumeName = document.querySelector(".perfume-name")
  const businessMatches = document.getElementById("businessMatches")

  quizQuestion.style.display = "none"
  quizResult.style.display = "block"

  // Get personalized perfume based on all three answers
  const mood = quizAnswers[0]
  const environment = quizAnswers[1]
  const scent = quizAnswers[2]

  let personalizedPerfume = "Custom Blend"

  if (perfumeDatabase[mood] && perfumeDatabase[mood][environment] && perfumeDatabase[mood][environment][scent]) {
    personalizedPerfume = perfumeDatabase[mood][environment][scent]
  }

  perfumeName.textContent = personalizedPerfume

  // Find matching businesses
  const perfumeBusinesses = businesses.filter(
    (business) => business.category === "perfumes" && business.products && business.products.length > 0,
  )

  businessMatches.innerHTML = ""

  if (perfumeBusinesses.length > 0) {
    const matchesTitle = document.createElement("h4")
    matchesTitle.textContent = "Available from these businesses:"
    businessMatches.appendChild(matchesTitle)

    perfumeBusinesses.forEach((business) => {
      const businessCard = document.createElement("div")
      businessCard.className = "business-match-card"
      businessCard.innerHTML = `
                <div class="business-info">
                    ${business.logo ? `<img src="${business.logo}" alt="${business.businessName}" class="business-logo">` : ""}
                    <div class="business-details">
                        <h5>${business.businessName}</h5>
                        <p>${business.description}</p>
                        <div class="contact-info">
                            <span>📧 ${business.email}</span>
                            <span>📞 ${business.phone}</span>
                        </div>
                    </div>
                </div>
                <button class="contact-business-btn" onclick="contactBusiness('${business.email}', '${personalizedPerfume}')">
                    Contact for "${personalizedPerfume}"
                </button>
            `
      businessMatches.appendChild(businessCard)
    })
  } else {
    businessMatches.innerHTML = "<p>No perfume businesses currently available. Check back soon!</p>"
  }

  // Add perfume description
  const resultContent = document.querySelector(".result-content p")
  resultContent.textContent = `Based on your ${mood.toLowerCase()} mood, ${environment.toLowerCase()} preference, and love for ${scent.toLowerCase()} scents, we've crafted "${personalizedPerfume}" - your perfect fragrance blend.`
}

function contactBusiness(businessEmail, productName) {
  const business = businesses.find((b) => b.email === businessEmail)
  if (business) {
    const message = `Hi! I'm interested in a perfume similar to "${productName}" based on my Aromatech quiz results. Could you help me find something similar?`

    // Show contact modal
    showContactModal(business, message)
  }
}

function showContactModal(business, message) {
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
                    <p>${message}</p>
                </div>
                <div class="contact-actions">
                    <a href="mailto:${business.email}?subject=Inquiry from Aromatech&body=${encodeURIComponent(message)}" class="btn-primary">Send Email</a>
                    <a href="tel:${business.phone}" class="btn-secondary">Call Now</a>
                </div>
            </div>
        </div>
    `
  document.body.appendChild(modal)
}

function resetQuiz() {
  currentQuestion = 0
  quizAnswers = []

  const quizQuestion = document.querySelector(".quiz-question")
  const quizResult = document.getElementById("quizResult")
  const progressFill = document.querySelector(".progress-fill")
  const progressText = document.querySelector(".progress-text")

  quizQuestion.style.display = "block"
  quizResult.style.display = "none"

  progressFill.style.width = "33%"
  progressText.textContent = "Question 1 of 3"

  // Reset to first question
  const questionElement = document.querySelector(".quiz-question h5")
  const optionsContainer = document.querySelector(".quiz-options")

  questionElement.textContent = questions[0].question
  optionsContainer.innerHTML = ""

  questions[0].options.forEach((option) => {
    const button = document.createElement("button")
    button.className = "quiz-option"
    button.textContent = option
    button.onclick = nextQuestion
    optionsContainer.appendChild(button)
  })
}

// Category search
function searchCategory(category) {
  const categoryProducts = allProducts.filter((product) => product.category === category)

  if (categoryProducts.length > 0) {
    toggleTeenaAI()
    setTimeout(() => {
      addChatMessage(`Show me ${category} products`, "user")
      processTeenaAIResponse(category)
    }, 500)
  } else {
    alert(`No ${category} products available yet. Businesses are still adding their inventory!`)
  }
}

// Initialize buyer interface
document.addEventListener("DOMContentLoaded", () => {
  loadBusinessData()

  // Initialize chat with welcome message
  chatHistory.push({
    message:
      "Hi! I'm TeenaAI, your personal shopping assistant. I can help you find products from our network of small businesses. What are you looking for today?",
    sender: "bot",
    timestamp: new Date(),
  })
})
