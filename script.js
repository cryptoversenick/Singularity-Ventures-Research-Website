// Slow-motion galaxy animation
const canvas = document.getElementById('galaxy-canvas');
const ctx = canvas.getContext('2d');

let stars = [];
let shootingStars = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class SlowStar {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.z = Math.random() * canvas.width; // Depth
        this.size = Math.random() * 1.5 + 0.5;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.twinkleSpeed = (Math.random() - 0.5) * 0.003; // Very slow twinkle

        // Different star colors
        const rand = Math.random();
        if (rand > 0.9) {
            this.color = { r: 150, g: 200, b: 255 }; // Blue
        } else if (rand > 0.7) {
            this.color = { r: 255, g: 240, b: 200 }; // Yellow
        } else {
            this.color = { r: 255, g: 255, b: 255 }; // White
        }
    }

    update() {
        // Move through space (towards viewer) - quicker but smooth
        this.z -= 1.2;

        // Calculate position based on depth
        const k = 128.0 / this.z;
        const px = this.x * k + canvas.width / 2;
        const py = this.y * k + canvas.height / 2;

        this.screenX = px;
        this.screenY = py;
        this.screenSize = this.size * k;

        // Twinkle
        this.opacity += this.twinkleSpeed;
        if (this.opacity <= 0.3 || this.opacity >= 0.8) {
            this.twinkleSpeed *= -1;
        }

        // Reset when star passes viewer
        if (this.z < 1 || this.screenX < -50 || this.screenX > canvas.width + 50 ||
            this.screenY < -50 || this.screenY > canvas.height + 50) {
            this.x = (Math.random() - 0.5) * canvas.width;
            this.y = (Math.random() - 0.5) * canvas.height;
            this.z = canvas.width;
        }
    }

    draw() {
        if (this.screenX && this.screenY && this.screenSize > 0) {
            // Draw glow
            const gradient = ctx.createRadialGradient(
                this.screenX, this.screenY, 0,
                this.screenX, this.screenY, this.screenSize * 2
            );
            gradient.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.opacity})`);
            gradient.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.screenX, this.screenY, this.screenSize * 2, 0, Math.PI * 2);
            ctx.fill();

            // Draw core
            ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.screenX, this.screenY, this.screenSize, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

class SlowShootingStar {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height * 0.5;
        this.length = Math.random() * 100 + 80;
        this.speed = Math.random() * 3 + 2;
        this.size = Math.random() * 1.5 + 0.8;
        this.opacity = 0;
        this.fadeIn = true;

        // Diverse colorful shooting stars
        const colors = [
            { r: 0, g: 212, b: 255 },      // Cyan
            { r: 192, g: 132, b: 252 },    // Purple
            { r: 255, g: 0, b: 110 },      // Pink/Magenta
            { r: 255, g: 215, b: 0 },      // Gold
            { r: 124, g: 58, b: 237 },     // Deep Purple
            { r: 0, g: 255, b: 200 },      // Turquoise
            { r: 255, g: 120, b: 0 },      // Orange
            { r: 255, g: 255, b: 255 }     // White
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        // Fade in slowly
        if (this.fadeIn) {
            this.opacity += 0.005;
            if (this.opacity >= 0.8) {
                this.fadeIn = false;
            }
        } else {
            this.opacity -= 0.002;
        }

        this.x += this.speed;
        this.y += this.speed * 0.5;

        // Reset when off screen or fully faded
        if (this.opacity <= 0 || this.x > canvas.width + this.length || this.y > canvas.height) {
            // Random delay before next shooting star
            setTimeout(() => this.reset(), Math.random() * 10000 + 5000);
            this.opacity = 0;
            this.x = -1000; // Move off screen
        }
    }

    draw() {
        if (this.opacity > 0) {
            const gradient = ctx.createLinearGradient(
                this.x, this.y,
                this.x - this.length, this.y - this.length * 0.5
            );
            gradient.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.opacity})`);
            gradient.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = this.size;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.length, this.y - this.length * 0.5);
            ctx.stroke();
        }
    }
}

function initStars() {
    stars = [];
    // Create 200 stars for parallax effect
    for (let i = 0; i < 200; i++) {
        stars.push(new SlowStar());
    }

    shootingStars = [];
    // Create 8 shooting stars
    for (let i = 0; i < 8; i++) {
        shootingStars.push(new SlowShootingStar());
    }
}

function animate() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw stars
    stars.forEach(star => {
        star.update();
        star.draw();
    });

    // Update and draw shooting stars
    shootingStars.forEach(star => {
        star.update();
        star.draw();
    });

    requestAnimationFrame(animate);
}

// Initialize
resizeCanvas();
initStars();
animate();

window.addEventListener('resize', () => {
    resizeCanvas();
    initStars();
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form Handling
const form = document.querySelector('.contact-form');
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);

    // Show success message
    const button = form.querySelector('.submit-button');
    const originalText = button.textContent;
    button.textContent = 'Message Sent!';
    button.style.background = 'linear-gradient(135deg, #10b981, #059669)';

    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = 'linear-gradient(135deg, var(--primary), var(--accent))';
        form.reset();
    }, 3000);
});

// Parallax Effect on Mouse Move - Disabled to keep text fixed
// document.addEventListener('mousemove', (e) => {
//     const mouseX = e.clientX / window.innerWidth;
//     const mouseY = e.clientY / window.innerHeight;

//     const cards = document.querySelectorAll('.card');
//     cards.forEach((card, index) => {
//         const speedX = (index + 1) * 5;
//         const speedY = (index + 1) * 5;
//         const x = (mouseX - 0.5) * speedX;
//         const y = (mouseY - 0.5) * speedY;
//         card.style.transform = `translateX(${x}px) translateY(${y}px)`;
//     });
// });

// Intersection Observer for Animations - Disabled to keep text fixed
// const observerOptions = {
//     threshold: 0.1,
//     rootMargin: '0px 0px -100px 0px'
// };

// const observer = new IntersectionObserver((entries) => {
//     entries.forEach(entry => {
//         if (entry.isIntersecting) {
//             entry.target.style.opacity = '1';
//             entry.target.style.transform = 'translateY(0)';
//         }
//     });
// }, observerOptions);

// document.querySelectorAll('section').forEach(section => {
//     section.style.opacity = '0';
//     section.style.transform = 'translateY(50px)';
//     section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
//     observer.observe(section);
// });

// Scroll effect - fade out galaxy background as you scroll down
window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const windowHeight = window.innerHeight;
    const galaxyCanvas = document.getElementById('galaxy-canvas');

    // Calculate opacity based on scroll (fades out after first viewport)
    const fadeStart = windowHeight * 0.5;
    const fadeEnd = windowHeight * 2;

    let opacity = 1;
    if (scrolled > fadeStart) {
        opacity = 1 - Math.min((scrolled - fadeStart) / (fadeEnd - fadeStart), 0.7);
    }

    galaxyCanvas.style.opacity = opacity;
});
