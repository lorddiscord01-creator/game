document.addEventListener("DOMContentLoaded", function() {
    const canvas = document.getElementById("particlesCanvas");
    const ctx = canvas.getContext("2d");

    let particles = [];
    const numParticles = 100;
    const maxRadius = 1.5;
    const minRadius = 0.5;
    const maxSpeed = 0.05;
    const minSpeed = 0.01;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.radius = Math.random() * (maxRadius - minRadius) + minRadius;
            this.speed = Math.random() * (maxSpeed - minSpeed) + minSpeed;
            this.directionX = Math.random() * 2 - 1; // -1 to 1
            this.directionY = Math.random() * 2 - 1; // -1 to 1
            this.color = "rgba(255, 255, 255, " + (Math.random() * 0.8 + 0.2) + ")";
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            this.x += this.directionX * this.speed;
            this.y += this.directionY * this.speed;

            // Wrap particles around the screen
            if (this.x < 0 - this.radius) this.x = canvas.width + this.radius;
            if (this.x > canvas.width + this.radius) this.x = 0 - this.radius;
            if (this.y < 0 - this.radius) this.y = canvas.height + this.radius;
            if (this.y > canvas.height + this.radius) this.y = 0 - this.radius;

            this.draw();
        }
    }

    function init() {
        particles = [];
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
        }
    }

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();
    init();
    animate();
});

