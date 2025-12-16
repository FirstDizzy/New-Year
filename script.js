const $ = selector => document.querySelector(selector);

const elements = {
  showBtn: $("#showLetterBtn"),
  letterSection: $("#letterSection"),
  countdown: $("#countdown"),
  year: $("#year")
};

// ✨ БЫСТРЫЕ ФЕЙЕРВЕРКИ СЗАДИ КУРСОРА (ОПТИМИЗИРОВАННЫЕ)
class TrailFireworks {
  constructor() {
    this.canvas = $("#fireworkCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.resize();
    
    this.particles = [];
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.prevMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    
    // Новогодние цвета
    this.colors = [
      "#ffd700", "#ffaa00", "#ff6b6b", "#ff9ff3", "#54a0ff",
      "#00d2d3", "#f9ca24", "#44ff44", "#ff9f43", "#c44569"
    ];
    
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));
    window.addEventListener("touchmove", (e) => this.onTouchMove(e), { passive: true });
    
    // 🔥 БЫСТРО: каждые 80-150мс
    this.nextFireworkTime = 0;
    this.fireworkInterval = 100;
    this.animate();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  onMouseMove(e) {
    this.prevMouse.x = this.mouse.x;
    this.prevMouse.y = this.mouse.y;
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
  }
  
  onTouchMove(e) {
    const touch = e.touches[0];
    this.prevMouse.x = this.mouse.x;
    this.prevMouse.y = this.mouse.y;
    this.mouse.x = touch.clientX;
    this.mouse.y = touch.clientY;
  }
  
  // 🔥 БЫСТРЫЙ взрыв: 12-20 частиц
  createTrailFirework() {
    const dx = this.mouse.x - this.prevMouse.x;
    const dy = this.mouse.y - this.prevMouse.y;
    
    let trailX = this.mouse.x - dx * 0.4;
    let trailY = this.mouse.y - dy * 0.4;
    
    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
      const angle = (Date.now() / 100) % (Math.PI * 2);
      trailX = this.mouse.x + Math.cos(angle) * 20;
      trailY = this.mouse.y + Math.sin(angle) * 20;
    }
    
    // 🔥 БОЛЬШЕ ЧАСТИЦ ДЛЯ ЯРКОСТИ
    for (let i = 0; i < 12 + Math.random() * 8; i++) {
      this.particles.push(new TrailParticle(trailX, trailY, this.colors));
    }
  }
  
  updateAutoFireworks(currentTime) {
    if (currentTime > this.nextFireworkTime) {
      this.createTrailFirework();
      // 🔥 СУПЕР-БЫСТРО: 80-150мс
      this.nextFireworkTime = currentTime + (400 + Math.random() * 70);
    }
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Постоянные быстрые фейерверки
    this.updateAutoFireworks(performance.now());
    
    // Обновляем частицы
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      this.particles[i].draw(this.ctx);
      if (this.particles[i].isDead()) {
        this.particles.splice(i, 1);
      }
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

class TrailParticle {
  constructor(x, y, colors) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = (Math.random() - 0.5) * 6;
    this.life = 1;
    this.decay = 0.03 + Math.random() * 0.02;
    this.size = 1.5 + Math.random() * 1.5;
    this.maxSize = this.size;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.gravity = 0.06;
    this.friction = 0.975;
    this.twinkle = Math.random() * Math.PI * 2;
  }
  
  update() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    // 🔥 БЕЗОПАСНЫЙ размер
    this.size = Math.max(0, this.maxSize * this.life);
    this.twinkle += 0.4;
  }
  
  draw(ctx) {
    const safeSize = Math.max(0, this.size);
    
    if (safeSize <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = this.life * (0.6 + Math.sin(this.twinkle) * 0.4);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6 + this.life * 6;
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, safeSize, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
  
  isDead() {
    return this.life <= 0 || this.size <= 0;
  }
}

// 🔥 ЗАПУСК ФЕЙЕРВЕРКОВ
const fireworks = new TrailFireworks();

// Кнопка
elements.showBtn.addEventListener("click", () => {
  elements.letterSection.scrollIntoView({ 
    behavior: "smooth", 
    block: "center" 
  });
});

// Подпись Деда Мороза
window.addEventListener("load", () => {
  const santaPath = document.getElementById("santaPath");
  if (santaPath) {
    const length = santaPath.getTotalLength();
    santaPath.style.strokeDasharray = length;
    santaPath.style.strokeDashoffset = length;
    santaPath.style.animation = "draw-sign 3s ease-out 1s forwards";
  }
});

// Счётчик
function updateCountdown() {
  const now = new Date();
  const nextYear = new Date(now.getFullYear() + 1, 0, 1);
  const diff = nextYear - now;
  
  if (diff <= 0) {
    elements.countdown.innerHTML = "С Новым Годом! 🎉✨";
    return;
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  elements.countdown.innerHTML = `⛄ До Нового Года: <strong>${days} дн.</strong> ${hours} ч. ${minutes} мин.`;
}

setInterval(updateCountdown, 60000);
updateCountdown();

elements.year.textContent = new Date().getFullYear();

// CSS анимация подписи
const style = document.createElement("style");
style.textContent = `
  @keyframes draw-sign {
    to { stroke-dashoffset: 0; }
  }
`;
document.head.appendChild(style);
