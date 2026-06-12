

const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

// ---------- 0. Preloader ----------
const preloader = document.getElementById("preloader");
window.addEventListener("load", () => {
  setTimeout(() => preloader.classList.add("hidden"), 1700);
});
// Phòng trường hợp font/tài nguyên tải chậm — tự ẩn sau 4s
setTimeout(() => preloader.classList.add("hidden"), 4000);

// ---------- 1. Particle background + sao băng ----------
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];
let shootingStars = [];
const mouse = { x: null, y: null };

const PARTICLE_COLORS = ["#00e5ff", "#8b5cf6", "#ec4899"];
const LINK_DISTANCE = 130;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initParticles();
}

function initParticles() {
  const count = Math.min(110, Math.floor((canvas.width * canvas.height) / 14000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    r: Math.random() * 1.8 + 0.6,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
  }));
}

function spawnShootingStar() {
  shootingStars.push({
    x: Math.random() * canvas.width * 0.8,
    y: Math.random() * canvas.height * 0.4,
    len: 160 + Math.random() * 120,
    speed: 9 + Math.random() * 6,
    angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
    life: 1,
  });
  setTimeout(spawnShootingStar, 3000 + Math.random() * 6000);
}
setTimeout(spawnShootingStar, 2500);

function drawShootingStars() {
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.life -= 0.012;

    if (s.life <= 0 || s.x > canvas.width + s.len || s.y > canvas.height + s.len) {
      shootingStars.splice(i, 1);
      continue;
    }

    const tailX = s.x - Math.cos(s.angle) * s.len;
    const tailY = s.y - Math.sin(s.angle) * s.len;
    const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * s.life})`);
    grad.addColorStop(0.3, `rgba(0, 229, 255, ${0.5 * s.life})`);
    grad.addColorStop(1, "rgba(0, 229, 255, 0)");

    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(tailX, tailY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${s.life})`;
    ctx.fill();
  }
}

// ---------- Pháo hoa hạt khi click ----------
let bursts = [];

function spawnBurst(x, y) {
  const count = 22;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 2 + Math.random() * 4;
    bursts.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 1.5 + Math.random() * 2,
      life: 1,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    });
  }
}

window.addEventListener("click", (e) => spawnBurst(e.clientX, e.clientY));

function drawBursts() {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.06; // trọng lực nhẹ
    b.vx *= 0.97;
    b.life -= 0.022;

    if (b.life <= 0) {
      bursts.splice(i, 1);
      continue;
    }

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.globalAlpha = b.life;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;

    // Hút nhẹ về phía con trỏ chuột
    if (mouse.x !== null) {
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 180 && dist > 0.01) {
        p.x += (dx / dist) * 0.35;
        p.y += (dy / dist) * 0.35;
      }
    }

    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    p.x = Math.max(0, Math.min(canvas.width, p.x));
    p.y = Math.max(0, Math.min(canvas.height, p.y));

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.8;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < LINK_DISTANCE) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(139, 92, 246, ${0.18 * (1 - dist / LINK_DISTANCE)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  drawShootingStars();
  drawBursts();
  requestAnimationFrame(drawParticles);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawParticles();

// ---------- 2. Con trỏ neon + cursor glow ----------
const cursorGlow = document.getElementById("cursorGlow");
const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
let ringX = 0, ringY = 0;
let dotX = 0, dotY = 0;

window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  dotX = e.clientX;
  dotY = e.clientY;
  cursorGlow.style.left = e.clientX + "px";
  cursorGlow.style.top = e.clientY + "px";
  cursorDot.style.left = dotX + "px";
  cursorDot.style.top = dotY + "px";
});

window.addEventListener("mouseout", () => {
  mouse.x = null;
  mouse.y = null;
});

// Vòng tròn bám theo có độ trễ — tạo cảm giác mượt
function animateRing() {
  ringX += (dotX - ringX) * 0.16;
  ringY += (dotY - ringY) * 0.16;
  cursorRing.style.left = ringX + "px";
  cursorRing.style.top = ringY + "px";
  requestAnimationFrame(animateRing);
}
if (!isTouchDevice) animateRing();

// Phóng to vòng khi rê vào phần tử tương tác
document.querySelectorAll("a, button, .tile").forEach((el) => {
  el.addEventListener("mouseenter", () => cursorRing.classList.add("hovering"));
  el.addEventListener("mouseleave", () => cursorRing.classList.remove("hovering"));
});

// ---------- 3. Typing effect ----------
const phrases = [
  "Sinh viên đầy nhiệt huyết",
  "Người yêu công nghệ",
  "Luôn sẵn sàng học hỏi",
  "Hướng tới tương lai",
];
const typingEl = document.getElementById("typingText");
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const current = phrases[phraseIndex];
  typingEl.textContent = current.slice(0, charIndex);

  let delay;
  if (!deleting) {
    charIndex++;
    delay = 75;
    if (charIndex > current.length) {
      deleting = true;
      delay = 1800;
    }
  } else {
    charIndex--;
    delay = 35;
    if (charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
  }
  setTimeout(typeLoop, delay);
}
typeLoop();

// ---------- 4. Đồng hồ thời gian thực ----------
const clockTime = document.getElementById("clockTime");
const clockDate = document.getElementById("clockDate");
const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function updateClock() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  clockTime.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  clockDate.textContent = dateFormatter.format(now);
}
updateClock();
setInterval(updateClock, 1000);

// ---------- 5. Reveal khi cuộn ----------
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${(i % 5) * 0.07}s`;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ---------- 6. Đếm số liệu (stats) ----------
const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statsObserver.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll(".stat-num").forEach((el) => statsObserver.observe(el));

// ---------- 7. Navbar, thanh tiến trình, nút về đầu trang ----------
const navbar = document.getElementById("navbar");
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  navbar.classList.toggle("scrolled", y > 40);
  backToTop.classList.toggle("show", y > 600);

  const total = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (total > 0 ? (y / total) * 100 : 0) + "%";

  highlightActiveNav();
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Đánh dấu mục đang xem trên navbar (theo các ô có id)
const navAnchors = [...document.querySelectorAll("[data-nav]")];
const navTargets = navAnchors
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

function highlightActiveNav() {
  const pos = window.scrollY + window.innerHeight * 0.4;
  let currentId = "";
  for (const t of navTargets) {
    if (t.offsetTop <= pos) currentId = t.id;
  }
  navAnchors.forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
  });
}

// ---------- 8. Menu mobile ----------
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
  })
);

// ---------- 9. Đèn rọi theo chuột cho mọi ô + nghiêng 3D cho ô nhỏ ----------
document.querySelectorAll(".tile").forEach((tile) => {
  const tiltable = tile.hasAttribute("data-tilt") && !isTouchDevice;

  tile.addEventListener("mousemove", (e) => {
    const rect = tile.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tile.style.setProperty("--mx", px * 100 + "%");
    tile.style.setProperty("--my", py * 100 + "%");
    if (tiltable) {
      tile.style.transform = `translateY(-4px) rotateX(${-(py - 0.5) * 7}deg) rotateY(${(px - 0.5) * 7}deg)`;
    }
  });

  tile.addEventListener("mouseleave", () => {
    if (tiltable) tile.style.transform = "";
  });
});

// ---------- 10. Nút "nam châm" hút theo chuột ----------
if (!isTouchDevice) {
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px) scale(1.05)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}
