// 1. 2-second splash screen
setTimeout(() => {
  const splash = document.getElementById("splashScreen");
  if (splash) splash.classList.add("hidden");
}, 2000);

// 2. Aesthetic click color flash on all buttons & nav links
document.querySelectorAll("button, nav a").forEach((el) => {
  el.addEventListener("pointerdown", () => {
    el.classList.add("clicked");
  });

  const clearClicked = () => el.classList.remove("clicked");
  el.addEventListener("pointerup", () => setTimeout(clearClicked, 160));
  el.addEventListener("pointerleave", clearClicked);
  el.addEventListener("pointercancel", clearClicked);
});

// 3. Facebook-style auto-hide / auto-show header on scroll
const mainHeader = document.getElementById("mainHeader");
let lastScrollY = window.scrollY;
let scrollTicking = false;

function handleHeaderScroll() {
  const currentScrollY = window.scrollY;
  const authOpen = document.getElementById("authModal")?.style.display === "flex";

  if (authOpen || currentScrollY <= 80) {
    mainHeader.classList.remove("header-hidden");
  } else if (currentScrollY > lastScrollY + 6) {
    mainHeader.classList.add("header-hidden");
  } else if (currentScrollY < lastScrollY - 6) {
    mainHeader.classList.remove("header-hidden");
  }

  lastScrollY = Math.max(0, currentScrollY);
  scrollTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(handleHeaderScroll);
      scrollTicking = true;
    }
  },
  { passive: true }
);

// Home link scrolls cleanly to top and ensures header is visible
const homeLink = document.getElementById("homeLink");
if (homeLink) {
  homeLink.addEventListener("click", (e) => {
    e.preventDefault();
    mainHeader.classList.remove("header-hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// 4. Dark / Light mode toggle (Half-moon in Light Mode, Sun in Dark Mode)
const modeBtn = document.getElementById("modeBtn");

const HALF_MOON_SVG = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3a9 9 0 0 0 0 18A9 9 0 0 0 12 3zm0 2.2A6.8 6.8 0 0 1 12 18.8V5.2z" fill="#ffffff"/>
  </svg>
`;

const SUN_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="#ffd28a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4.5" fill="#ffd28a" stroke="none"/>
    <line x1="12" y1="2.5" x2="12" y2="5"/>
    <line x1="12" y1="19" x2="12" y2="21.5"/>
    <line x1="2.5" y1="12" x2="5" y2="12"/>
    <line x1="19" y1="12" x2="21.5" y2="12"/>
    <line x1="5.28" y1="5.28" x2="7.05" y2="7.05"/>
    <line x1="16.95" y1="16.95" x2="18.72" y2="18.72"/>
    <line x1="18.72" y1="5.28" x2="16.95" y2="7.05"/>
    <line x1="7.05" y1="16.95" x2="5.28" y2="18.72"/>
  </svg>
`;

function updateModeIcon() {
  const isDark = document.body.classList.contains("dark");
  modeBtn.innerHTML = isDark ? SUN_SVG : HALF_MOON_SVG;
  modeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  modeBtn.setAttribute("title", isDark ? "Light Mode" : "Dark Mode");
}

if (localStorage.getItem("spaDark") === "true") {
  document.body.classList.add("dark");
}
updateModeIcon();

modeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("spaDark", document.body.classList.contains("dark"));
  updateModeIcon();
});

// 5. Log in / Create Account screen & session state
const authModal = document.getElementById("authModal");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userBadge = document.getElementById("userBadge");
const backHomeBtn = document.getElementById("backHomeBtn");
const showLoginTab = document.getElementById("showLoginTab");
const showCreateTab = document.getElementById("showCreateTab");
const loginForm = document.getElementById("loginForm");
const createForm = document.getElementById("createForm");
const loginMsg = document.getElementById("loginMsg");
const createMsg = document.getElementById("createMsg");

const getUsers = () => JSON.parse(localStorage.getItem("spaUsers")) ?? [];

function syncAuthUI() {
  const currentUser = JSON.parse(localStorage.getItem("spaCurrentUser"));
  if (currentUser) {
    userBadge.textContent = `Signed in as ${currentUser.name}`;
    loginBtn.style.display = "none";
    registerBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
  } else {
    userBadge.textContent = "";
    loginBtn.style.display = "inline-block";
    registerBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
  }
}
syncAuthUI();

function openLogin() {
  loginMsg.textContent = "";
  createMsg.textContent = "";
  showLoginTab.classList.add("active");
  showCreateTab.classList.remove("active");
  loginForm.style.display = "flex";
  createForm.style.display = "none";
  authModal.style.display = "flex";
  mainHeader.classList.remove("header-hidden");
  document.body.style.overflow = "hidden";
}

function openCreate() {
  loginMsg.textContent = "";
  createMsg.textContent = "";
  showCreateTab.classList.add("active");
  showLoginTab.classList.remove("active");
  createForm.style.display = "flex";
  loginForm.style.display = "none";
  authModal.style.display = "flex";
  mainHeader.classList.remove("header-hidden");
  document.body.style.overflow = "hidden";
}

function closeAuth() {
  authModal.style.display = "none";
  document.body.style.overflow = "";
}

loginBtn.addEventListener("click", openLogin);
registerBtn.addEventListener("click", openCreate);
showLoginTab.addEventListener("click", openLogin);
showCreateTab.addEventListener("click", openCreate);
backHomeBtn.addEventListener("click", closeAuth);

createForm.addEventListener("submit", (e) => {
  e.preventDefault();
  createMsg.textContent = "";

  const name = document.getElementById("createName").value.trim();
  const email = document.getElementById("createUser").value.trim().toLowerCase();
  const password = document.getElementById("createPass").value;

  if (password.length < 8) {
    createMsg.textContent = "Password must be at least 8 characters.";
    return;
  }

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    createMsg.textContent = "Email is already registered.";
    return;
  }

  localStorage.setItem("spaUsers", JSON.stringify([...users, { name, email, password }]));
  createForm.reset();
  openLogin();
  loginMsg.textContent = "Account created! Please log in.";
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loginMsg.textContent = "";

  const email = document.getElementById("loginUser").value.trim().toLowerCase();
  const password = document.getElementById("loginPass").value;
  const user = getUsers().find((u) => u.email === email && u.password === password);

  if (!user) {
    loginMsg.textContent = "Invalid email or password.";
    return;
  }

  localStorage.setItem("spaCurrentUser", JSON.stringify(user));
  loginForm.reset();
  closeAuth();
  syncAuthUI();
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("spaCurrentUser");
  syncAuthUI();
});

// 6. Live search filter on Campus Notices
const noticeSearch = document.getElementById("noticeSearch");
const noticesContainer = document.querySelector(".notices");

noticeSearch.addEventListener("input", () => {
  const query = noticeSearch.value.trim().toLowerCase();
  const cards = noticesContainer.querySelectorAll(".notice");

  cards.forEach((card) => {
    const title = card.querySelector("h3")?.textContent.toLowerCase() ?? "";
    const tag = card.querySelector(".tag")?.textContent.toLowerCase() ?? "";
    const body = card.querySelector("p:last-of-type")?.textContent.toLowerCase() ?? "";
    const matches = title.includes(query) || tag.includes(query) || body.includes(query);
    card.style.display = matches ? "" : "none";
  });
});

// 7. Add new notice from the "Post a Notice" form
const noticeForm = document.getElementById("noticeForm");

noticeForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const category = document.getElementById("category").value;
  const rawDate = document.getElementById("date").value;
  const message = document.getElementById("message").value.trim();

  const formattedDate = rawDate
    ? new Date(`${rawDate}T00:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Today";

  const article = document.createElement("article");
  article.className = "notice";
  article.innerHTML = `
    <h3></h3>
    <p class="meta">
      <time datetime="${rawDate}">${formattedDate}</time>
      <span class="tag"></span>
    </p>
    <p></p>
  `;

  article.querySelector("h3").textContent = title;
  article.querySelector(".tag").textContent = category;
  article.querySelector("p:last-of-type").textContent = message;

  noticesContainer.prepend(article);
  noticeForm.reset();
});