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

        // Light blue shooting stars
        const colors = [
            { r: 135, g: 206, b: 250 },    // Light Sky Blue
            { r: 173, g: 216, b: 230 },    // Light Blue
            { r: 176, g: 224, b: 230 },    // Powder Blue
            { r: 100, g: 180, b: 255 },    // Light Blue
            { r: 0, g: 191, b: 255 },      // Deep Sky Blue
            { r: 135, g: 206, b: 235 },    // Sky Blue
            { r: 176, g: 196, b: 222 },    // Light Steel Blue
            { r: 240, g: 248, b: 255 }     // Alice Blue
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
    const researchSection = document.querySelector('.research');

    // Calculate opacity based on scroll (fades out after first viewport)
    const fadeStart = windowHeight * 0.5;
    const fadeEnd = windowHeight * 2;

    let opacity = 1;
    if (scrolled > fadeStart) {
        opacity = 1 - Math.min((scrolled - fadeStart) / (fadeEnd - fadeStart), 0.7);
    }

    galaxyCanvas.style.opacity = opacity;

    // Dim the research section background when scrolling
    if (researchSection) {
        const researchTop = researchSection.offsetTop;
        const researchHeight = researchSection.offsetHeight;

        // Check if research section is in view
        if (scrolled + windowHeight * 0.5 >= researchTop && scrolled <= researchTop + researchHeight) {
            // Calculate how far into the section we've scrolled
            const sectionProgress = Math.min((scrolled + windowHeight * 0.5 - researchTop) / (windowHeight * 0.3), 1);
            const darkness = 0.08 + (sectionProgress * 0.12); // Darken from 0.08 to 0.2 (lighter)
            researchSection.style.background = `rgba(0, 0, 0, ${darkness})`;
        } else if (scrolled > researchTop + researchHeight) {
            // Keep it slightly dark after scrolling past
            researchSection.style.background = 'rgba(0, 0, 0, 0.2)';
        } else {
            // Reset before reaching section
            researchSection.style.background = 'rgba(99, 102, 241, 0.03)';
        }
    }
});

// Portfolio Returns Chart
const chartCanvas = document.getElementById('returns-canvas');
if (chartCanvas) {
    const chartCtx = chartCanvas.getContext('2d');

    // Set canvas size
    function resizeChart() {
        chartCanvas.width = chartCanvas.offsetWidth;
        chartCanvas.height = 400;
        drawChart();
    }

    // Timeline: Jan 2024 to Jan 2026 (25 months)
    const months = ['Jan 24', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan 25', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan 26'];

    // Different inception dates for each asset (null = not yet invested)
    // BTC: Jan 20, 2024 (index 0) -> +145%
    const btcData = [0, 8, 15, 22, 35, 42, 50, 55, 48, 62, 75, 90, 105, 95, 100, 110, 118, 128, 135, 140, 142, 144, 145, 145, 145];

    // ETH: Apr 2025 (index 15) -> +18%
    const ethData = [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 0, 5, 8, 10, 12, 14, 15, 16, 17, 18];

    // SOL: Mar 2024 (index 2) -> +95%
    const solData = [null, null, 0, 8, 18, 28, 35, 42, 35, 52, 65, 78, 85, 75, 80, 85, 88, 92, 93, 94, 94.5, 95, 95, 95, 95];

    // Premium-only assets (blurred)
    // SUI: Oct 2024 (index 9) -> +180%
    const suiData = [null, null, null, null, null, null, null, null, null, 0, 25, 55, 85, 72, 95, 115, 135, 150, 162, 170, 175, 178, 180, 180, 180];

    // TSLA: Jan 2025 (index 12) -> +65%
    const tslaData = [null, null, null, null, null, null, null, null, null, null, null, null, 0, 8, 15, 22, 30, 38, 45, 50, 55, 58, 62, 64, 65];

    // NVDA: Mar 2024 (index 2) -> +120%
    const nvdaData = [null, null, 0, 10, 22, 35, 45, 55, 48, 65, 78, 90, 98, 92, 98, 105, 110, 115, 117, 118, 119, 119.5, 120, 120, 120];

    // AVAX: May 2024 (index 4) -> +110%
    const avaxData = [null, null, null, null, 0, 12, 25, 35, 28, 45, 58, 72, 85, 78, 88, 95, 100, 105, 107, 108, 109, 109.5, 110, 110, 110];

    // ONDO: Aug 2024 (index 7) -> +145%
    const ondoData = [null, null, null, null, null, null, null, 0, 15, 35, 55, 75, 95, 88, 105, 118, 128, 135, 140, 142, 143, 144, 145, 145, 145];

    function drawChart() {
        const width = chartCanvas.width;
        const height = chartCanvas.height;
        const padding = 60;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // Clear canvas
        chartCtx.clearRect(0, 0, width, height);

        // Draw grid
        chartCtx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
        chartCtx.lineWidth = 1;

        // Horizontal grid lines - 8 lines for better granularity
        for (let i = 0; i <= 8; i++) {
            const y = padding + (chartHeight / 8) * i;
            chartCtx.beginPath();
            chartCtx.moveTo(padding, y);
            chartCtx.lineTo(width - padding, y);
            chartCtx.stroke();
        }

        // Vertical grid lines
        const numMonths = months.length - 1;
        for (let i = 0; i <= numMonths; i++) {
            const x = padding + (chartWidth / numMonths) * i;
            chartCtx.beginPath();
            chartCtx.moveTo(x, padding);
            chartCtx.lineTo(x, height - padding);
            chartCtx.stroke();
        }

        // Linear scale function
        function getLinearY(value) {
            // Linear scale from 0% to max (200%)
            const minValue = 0;
            const maxValue = 200;
            const normalizedValue = (value - minValue) / (maxValue - minValue);
            const y = height - padding - normalizedValue * chartHeight;
            return y;
        }

        // Draw lines with null handling (starts from inception) and inception marker
        function drawLine(data, color, lineWidth, shadow) {
            chartCtx.strokeStyle = color;
            chartCtx.lineWidth = lineWidth;
            chartCtx.shadowColor = shadow;
            chartCtx.shadowBlur = 15;

            chartCtx.beginPath();
            let started = false;
            let inceptionX = null;
            let inceptionY = null;

            data.forEach((value, index) => {
                if (value === null) return;

                const x = padding + (chartWidth / (data.length - 1)) * index;
                const y = getLinearY(value);

                if (!started) {
                    chartCtx.moveTo(x, y);
                    started = true;
                    inceptionX = x;
                    inceptionY = y;
                } else {
                    chartCtx.lineTo(x, y);
                }
            });
            chartCtx.stroke();
            chartCtx.shadowBlur = 0;

            // Draw inception point marker (circle)
            if (inceptionX !== null && inceptionY !== null) {
                // Outer glow
                chartCtx.beginPath();
                chartCtx.arc(inceptionX, inceptionY, 8, 0, Math.PI * 2);
                chartCtx.fillStyle = shadow;
                chartCtx.fill();

                // Inner circle
                chartCtx.beginPath();
                chartCtx.arc(inceptionX, inceptionY, 5, 0, Math.PI * 2);
                chartCtx.fillStyle = color;
                chartCtx.fill();

                // White center dot
                chartCtx.beginPath();
                chartCtx.arc(inceptionX, inceptionY, 2, 0, Math.PI * 2);
                chartCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                chartCtx.fill();
            }
        }

        // Draw BTC (orange)
        drawLine(btcData, 'rgba(251, 146, 60, 0.9)', 3, 'rgba(251, 146, 60, 0.6)');

        // Draw SOL (purple)
        drawLine(solData, 'rgba(168, 85, 247, 0.9)', 3, 'rgba(168, 85, 247, 0.6)');

        // Draw ETH (cyan)
        drawLine(ethData, 'rgba(0, 212, 255, 0.9)', 3, 'rgba(0, 212, 255, 0.6)');

        // Draw premium-only blurred lines
        function drawBlurredLine(data, color) {
            chartCtx.strokeStyle = color;
            chartCtx.lineWidth = 4;
            chartCtx.filter = 'blur(12px)';
            chartCtx.globalAlpha = 0.4;

            chartCtx.beginPath();
            let started = false;

            data.forEach((value, index) => {
                if (value === null) return;

                const x = padding + (chartWidth / (data.length - 1)) * index;
                const y = getLinearY(value);

                if (!started) {
                    chartCtx.moveTo(x, y);
                    started = true;
                } else {
                    chartCtx.lineTo(x, y);
                }
            });
            chartCtx.stroke();
            chartCtx.filter = 'none';
            chartCtx.globalAlpha = 1.0;
        }

        // Draw blurred premium assets
        drawBlurredLine(suiData, 'rgba(236, 72, 153, 0.7)');  // SUI pink
        drawBlurredLine(tslaData, 'rgba(239, 68, 68, 0.7)');  // TSLA red
        drawBlurredLine(nvdaData, 'rgba(118, 185, 0, 0.7)');  // NVDA green
        drawBlurredLine(avaxData, 'rgba(232, 65, 66, 0.7)');  // AVAX red
        drawBlurredLine(ondoData, 'rgba(0, 122, 255, 0.7)');  // ONDO blue

        // Draw labels
        chartCtx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        chartCtx.font = '12px Arial';
        chartCtx.textAlign = 'center';

        // X-axis labels (months) - show every 3rd month to avoid crowding
        months.forEach((month, index) => {
            if (index % 3 === 0 || index === months.length - 1) {
                const x = padding + (chartWidth / (months.length - 1)) * index;
                chartCtx.fillText(month, x, height - padding + 25);
            }
        });

        // Y-axis labels (percentages) - linear scale matching grid lines
        chartCtx.textAlign = 'right';
        const yLabels = [200, 175, 150, 125, 100, 75, 50, 25, 0];
        yLabels.forEach((value) => {
            const y = getLinearY(value);
            chartCtx.fillText(value + '%', padding - 10, y + 5);
        });

        // Draw asset labels above their lines at the end
        chartCtx.font = 'bold 12px Arial';
        chartCtx.textAlign = 'left';

        // BTC label (orange) - at the end of the line
        const btcEndX = padding + chartWidth;
        const btcEndY = getLinearY(btcData[btcData.length - 1]);
        chartCtx.fillStyle = 'rgba(251, 146, 60, 1)';
        chartCtx.fillText('BTC', btcEndX + 8, btcEndY + 4);

        // SOL label (purple) - at the end of the line
        const solEndY = getLinearY(solData[solData.length - 1]);
        chartCtx.fillStyle = 'rgba(168, 85, 247, 1)';
        chartCtx.fillText('SOL', btcEndX + 8, solEndY + 4);

        // ETH label (cyan) - at the end of the line
        const ethEndY = getLinearY(ethData[ethData.length - 1]);
        chartCtx.fillStyle = 'rgba(0, 212, 255, 1)';
        chartCtx.fillText('ETH', btcEndX + 8, ethEndY + 4);

    }

    // Initial draw
    resizeChart();

    // Redraw on resize
    window.addEventListener('resize', resizeChart);
}
