const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navItems = [...document.querySelectorAll(".nav-link")];

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.classList.contains("nav-link")) {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 5, 4) * 65}ms`;
  revealObserver.observe(element);
});

const sections = [...document.querySelectorAll("main section[id]")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((item) => {
        item.classList.toggle("active", item.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

window.addEventListener("scroll", () => {
  navbar.classList.toggle("fixed", window.scrollY > 120);
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
  document.getElementById("scroll-progress").style.width = `${progress}%`;
}, { passive: true });

const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const name = String(data.get("name")).trim();
  const email = String(data.get("email")).trim();
  const message = String(data.get("message")).trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  formStatus.textContent = "Opening your email app...";
  window.location.href = `mailto:anandhakrishan70@gmail.com?subject=${subject}&body=${body}`;
});

const cursorGlow = document.getElementById("cursor-glow");
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
let ringX = 0;
let ringY = 0;
let ringTargetX = 0;
let ringTargetY = 0;

window.addEventListener("pointermove", (event) => {
  ringTargetX = event.clientX;
  ringTargetY = event.clientY;
  cursorGlow.style.transform = `translate(${event.clientX - 210}px, ${event.clientY - 210}px)`;
  cursorDot.style.transform = `translate(${event.clientX - 3}px, ${event.clientY - 3}px)`;
  cursorDot.classList.add("active");
  cursorRing.classList.add("active");
}, { passive: true });

window.addEventListener("pointerleave", () => {
  cursorDot.classList.remove("active");
  cursorRing.classList.remove("active");
});

window.addEventListener("pointerdown", () => cursorRing.classList.add("pressing"));
window.addEventListener("pointerup", () => cursorRing.classList.remove("pressing"));

document.querySelectorAll("a, button, input, textarea").forEach((element) => {
  element.addEventListener("pointerenter", () => cursorRing.classList.add("hovering"));
  element.addEventListener("pointerleave", () => cursorRing.classList.remove("hovering"));
});

function animateCursorRing() {
  ringX += (ringTargetX - ringX) * 0.16;
  ringY += (ringTargetY - ringY) * 0.16;
  const ringSize = cursorRing.offsetWidth || 38;
  cursorRing.style.transform = `translate(${ringX - ringSize / 2}px, ${ringY - ringSize / 2}px)`;
  requestAnimationFrame(animateCursorRing);
}
animateCursorRing();


const earthCanvas = document.getElementById("earth-canvas");
const particleField = document.getElementById("particle-field");

for (let i = 0; i < 26; i += 1) {
  const particle = document.createElement("i");
  particle.style.left = `${58 + Math.random() * 38}%`;
  particle.style.top = `${8 + Math.random() * 78}%`;
  particle.style.animationDelay = `${-Math.random() * 5}s`;
  particle.style.animationDuration = `${4 + Math.random() * 5}s`;
  particleField.appendChild(particle);
}

function drawEarth() {
  if (!earthCanvas) return;
  const context = earthCanvas.getContext("2d");
  const size = earthCanvas.clientWidth || 410;
  const ratio = window.devicePixelRatio || 1;
  earthCanvas.width = size * ratio;
  earthCanvas.height = size * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const center = size / 2;
  const radius = size * 0.43;
  let rotation = 0;

  function render() {
    context.clearRect(0, 0, size, size);
    context.save();

    const sphere = context.createRadialGradient(center * 0.78, center * 0.68, radius * 0.04, center, center, radius);
    sphere.addColorStop(0, "#15365f");
    sphere.addColorStop(0.38, "#0b1c35");
    sphere.addColorStop(0.78, "#07101e");
    sphere.addColorStop(1, "#020409");

    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.fillStyle = sphere;
    context.fill();
    context.clip();

    context.lineWidth = 0.7;
    context.strokeStyle = "rgba(76, 151, 255, 0.20)";
    for (let latitude = -60; latitude <= 60; latitude += 30) {
      const y = center + (latitude / 90) * radius;
      context.beginPath();
      context.ellipse(center, y, radius * Math.sqrt(Math.max(0.18, 1 - (latitude / 100) ** 2)), radius * 0.12, 0, 0, Math.PI * 2);
      context.stroke();
    }
    for (let longitude = 0; longitude < 180; longitude += 30) {
      context.beginPath();
      context.ellipse(center, center, radius * Math.abs(Math.cos((longitude + rotation) * Math.PI / 180)) * 0.72, radius, 0, 0, Math.PI * 2);
      context.stroke();
    }

    const continentDots = [];
    function continent(cx, cy, rx, ry, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.sqrt(Math.random());
        continentDots.push({
          x: cx + Math.cos(angle) * rx * distance,
          y: cy + Math.sin(angle) * ry * distance
        });
      }
    }

    continent(155, 145, 72, 45, 95);
    continent(218, 180, 42, 70, 62);
    continent(278, 145, 58, 38, 72);
    continent(310, 230, 48, 55, 58);
    continent(265, 270, 20, 48, 32);
    continent(145, 270, 34, 48, 36);

    continentDots.forEach((dot) => {
      const dx = dot.x - center;
      const dy = dot.y - center;
      if (dx * dx + dy * dy < radius * radius) {
        context.beginPath();
        context.arc(dot.x, dot.y, Math.random() > 0.94 ? 1.25 : 0.65, 0, Math.PI * 2);
        context.fillStyle = Math.random() > 0.92 ? "#B7F500" : "rgba(91,169,255,.78)";
        context.shadowColor = context.fillStyle;
        context.shadowBlur = 5;
        context.fill();
      }
    });

    context.shadowBlur = 0;
    const networkArcs = [
      [145, 145, 235, 205],
      [235, 205, 326, 128],
      [326, 128, 278, 260],
      [278, 260, 155, 285],
      [155, 285, 145, 145]
    ];
    context.strokeStyle = "rgba(22,119,255,.40)";
    context.lineWidth = 0.8;
    networkArcs.forEach((arc) => {
      context.beginPath();
      context.moveTo(arc[0], arc[1]);
      context.quadraticCurveTo((arc[0] + arc[2]) / 2, (arc[1] + arc[3]) / 2 - 38, arc[2], arc[3]);
      context.stroke();
    });

    context.restore();

    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.strokeStyle = "rgba(111,179,255,.72)";
    context.lineWidth = 1.2;
    context.shadowColor = "#1677FF";
    context.shadowBlur = 18;
    context.stroke();
    context.shadowBlur = 0;

    rotation = (rotation + 0.08) % 360;
    requestAnimationFrame(render);
  }

  render();
}

drawEarth();

