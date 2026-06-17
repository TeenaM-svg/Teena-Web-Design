// Quiz functionality
let currentQuestion = 0;
let quizAnswers = [];

const questions = [
    {
        question: "How are you feeling today?",
        options: ["Energetic & Bold", "Calm & Peaceful", "Romantic & Dreamy", "Fresh & Clean"]
    },
    {
        question: "What's your ideal environment?",
        options: ["Urban & Modern", "Nature & Outdoors", "Cozy & Intimate", "Minimalist & Clean"]
    },
    {
        question: "Which scent family appeals to you?",
        options: ["Citrus & Zesty", "Floral & Sweet", "Woody & Warm", "Fresh & Aquatic"]
    }
];

const perfumeResults = {
    "Energetic & Bold": "Citrus Burst",
    "Calm & Peaceful": "Lavender Dreams",
    "Romantic & Dreamy": "Rose Garden",
    "Fresh & Clean": "Ocean Breeze"
};

function nextQuestion() {
    const selectedOption = event.target.textContent;
    quizAnswers.push(selectedOption);
    currentQuestion++;

    if (currentQuestion < questions.length) {
        updateQuizDisplay();
    } else {
        showQuizResult();
    }
}

function updateQuizDisplay() {
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    const questionElement = document.querySelector('.quiz-question h5');
    const optionsContainer = document.querySelector('.quiz-options');

    // Update progress
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    progressFill.style.width = progress + '%';
    progressText.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;

    // Update question and options
    questionElement.textContent = questions[currentQuestion].question;
    optionsContainer.innerHTML = '';

    questions[currentQuestion].options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = option;
        button.onclick = nextQuestion;
        optionsContainer.appendChild(button);
    });
}

function showQuizResult() {
    const quizQuestion = document.querySelector('.quiz-question');
    const quizResult = document.getElementById('quizResult');
    const perfumeName = document.querySelector('.perfume-name');

    quizQuestion.style.display = 'none';
    quizResult.style.display = 'block';

    // Get personalized perfume based on first answer
    const personalizedPerfume = perfumeResults[quizAnswers[0]] || "Custom Blend";
    perfumeName.textContent = personalizedPerfume;
}

function resetQuiz() {
    currentQuestion = 0;
    quizAnswers = [];
    
    const quizQuestion = document.querySelector('.quiz-question');
    const quizResult = document.getElementById('quizResult');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');

    quizQuestion.style.display = 'block';
    quizResult.style.display = 'none';
    
    progressFill.style.width = '33%';
    progressText.textContent = 'Question 1 of 3';

    // Reset to first question
    updateQuizDisplay();
}

// Mobile menu toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('mobile-active');
}

// Add click event to mobile menu toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }

    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            if (email) {
                alert('Thank you for subscribing! We\'ll keep you updated.');
                this.querySelector('input[type="email"]').value = '';
            }
        });
    }

    // Add to cart functionality (placeholder)
    const addToCartButtons = document.querySelectorAll('.btn:contains("Add to Cart")');
    addToCartButtons.forEach(button => {
        if (button.textContent.includes('Add to Cart')) {
            button.addEventListener('click', function() {
                // Add visual feedback
                const originalText = this.textContent;
                this.textContent = 'Added!';
                this.style.background = '#10b981';
                
                setTimeout(() => {
                    this.textContent = originalText;
                    this.style.background = '';
                }, 2000);
            });
        }
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe cards for animation
    const cards = document.querySelectorAll('.product-card, .tech-card, .gift-card, .feature');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Add CSS for mobile menu
const mobileMenuCSS = `
@media (max-width: 768px) {
    .nav-menu {
        position: fixed;
        top: 70px;
        left: -100%;
        width: 100%;
        height: calc(100vh - 70px);
        background: white;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        padding-top: 50px;
        transition: left 0.3s ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .nav-menu.mobile-active {
        left: 0;
    }
    
    .nav-menu a {
        font-size: 18px;
        margin: 20px 0;
    }
}
`;

// Inject mobile menu CSS
const style = document.createElement('style');
style.textContent = mobileMenuCSS;
document.head.appendChild(style);