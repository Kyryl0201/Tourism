/**
 * entry point for rendering Handlebars templates with internationalization.
 * - imports global styles (normalize, tailwind, icons, custom SCSS)
 * - registers common Handlebars helpers
 * - compiles and mounts each template into #app
 * - binds i18next to update `[data-lang]` elements on load and language change
 */

import Handlebars from 'handlebars';
import templates from './templates';
import i18next from './i18n';

import 'normalize.css';
import 'material-icons/iconfont/material-icons.css';
import 'flag-icons/css/flag-icons.min.css';
import '@/tailwind.css';
import '@/sass/styles.scss';

import "./styles.scss";
import header from "./templates/header.hbs";

// register common helpers
Handlebars.registerHelper('eq', (a, b) => a === b);

// template props resolver
const getProps = (name) => {
  const shared = {
    lang: i18next.language,
    timestamp: Date.now(),
  };

  const perTemplate = {
    nav: {},
    header: {},
    main: {},
    footer: {},
  };

  return { ...shared, ...(perTemplate[name] || {}) };
};

// mount root
const mount = document.getElementById('app');

if (!mount) {
  console.error('Mount point "#app" not found');
} else {
  mount.innerHTML = ''; // cleaning previous content

  const combinedHTML = Object.entries(templates)
    .map(([name, source]) => {
      try {
        return Handlebars.compile(source)(getProps(name));
      } catch (err) {
        console.error(`Failed to render template "${name}"`, err);
        return '';
      }
    })
    .join('');

  mount.innerHTML = combinedHTML;
}

// bind i18next to update translatable elements
const updateTranslations = () => {
  document.querySelectorAll('[data-lang]').forEach((el) => {
    const key = el.dataset.lang;
    if (key) el.textContent = i18next.t(key);
  });
};

i18next.on('initialized languageChanged', updateTranslations);
updateTranslations(); // initial trigger

// Вставляем шапку и контент
document.getElementById("app").innerHTML = `
  ${header()}
  <main class="p-6">
    <h1 class="text-2xl font-bold">Добро пожаловать!</h1>
  </main>
`;

/* ---------------- Бургер ---------------- */
const burgerBtn = document.getElementById("burgerBtn");
const menu = document.getElementById("menu");

burgerBtn.addEventListener("click", () => {
  menu.classList.toggle("hidden");
});

/* ---------------- Регистрация ---------------- */
const cabinetBtn = document.getElementById("cabinetBtn");
const cabinetModal = document.getElementById("cabinetModal");
const closeCabinet = document.getElementById("closeCabinet");
const registerForm = document.getElementById("registerForm");

cabinetBtn.addEventListener("click", () => {
  cabinetModal.classList.remove("hidden");
});

closeCabinet.addEventListener("click", () => {
  cabinetModal.classList.add("hidden");
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const photoFile = document.getElementById("photo").files[0];

  const reader = new FileReader();
  reader.onload = function () {
    const photo = reader.result;

    const user = { name, email, password, photo };
    localStorage.setItem("user", JSON.stringify(user));

    alert("Регистрация успешна!");
    cabinetModal.classList.add("hidden");
    loadUser();
  };

  if (photoFile) {
    reader.readAsDataURL(photoFile);
  } else {
    const user = { name, email, password };
    localStorage.setItem("user", JSON.stringify(user));

    alert("Регистрация успешна!");
    cabinetModal.classList.add("hidden");
    loadUser();
  }
});

/* ---------------- Личный кабинет ---------------- */
const userProfile = document.getElementById("userProfile");
const userName = document.getElementById("userName");
const userPhoto = document.getElementById("userPhoto");
const logoutBtn = document.getElementById("logoutBtn");

// Загружаем пользователя при старте
function loadUser() {
  const userData = localStorage.getItem("user");
  if (userData) {
    const user = JSON.parse(userData);

    cabinetBtn.classList.add("hidden");
    userProfile.classList.remove("hidden");

    userName.textContent = user.name;
    userPhoto.src = user.photo || "/logo.svg";
  }
}
loadUser();

// Выход
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("user");
  userProfile.classList.add("hidden");
  cabinetBtn.classList.remove("hidden");
  alert("Вы вышли из аккаунта!");
});

/* ---------------- Профиль ---------------- */
const profileModal = document.getElementById("profileModal");
const closeProfile = document.getElementById("closeProfile");
const profilePhoto = document.getElementById("profilePhoto");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const changePhotoBtn = document.getElementById("changePhotoBtn");
const newPhotoInput = document.getElementById("newPhoto");
const changePasswordBtn = document.getElementById("changePasswordBtn");

// Открыть профиль
userPhoto.addEventListener("click", openProfile);
userName.addEventListener("click", openProfile);

function openProfile() {
  const userData = localStorage.getItem("user");
  if (!userData) return;

  const user = JSON.parse(userData);
  profilePhoto.src = user.photo || "/logo.svg";
  profileName.textContent = user.name;
  profileEmail.textContent = user.email;

  profileModal.classList.remove("hidden");
}

// Закрыть профиль
closeProfile.addEventListener("click", () => {
  profileModal.classList.add("hidden");
});

// Смена фото
changePhotoBtn.addEventListener("click", () => {
  newPhotoInput.click();
});

newPhotoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    const newPhoto = reader.result;

    let user = JSON.parse(localStorage.getItem("user"));
    user.photo = newPhoto;
    localStorage.setItem("user", JSON.stringify(user));

    profilePhoto.src = newPhoto;
    userPhoto.src = newPhoto;
  };
  reader.readAsDataURL(file);
});

// Смена пароля
changePasswordBtn.addEventListener("click", () => {
  const newPass = prompt("Введите новый пароль:");
  if (newPass) {
    let user = JSON.parse(localStorage.getItem("user"));
    user.password = newPass;
    localStorage.setItem("user", JSON.stringify(user));
    alert("Пароль изменён!");
  }
})
