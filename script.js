// ---------------------------------------------
// CONFIG
// ---------------------------------------------
const apiKey = "298b95adcad4e9a5551a6bdc3d62cc7e";
const backendURL = "http://127.0.0.1:8000";

const mongoliaCities = [
  "Ulaanbaatar", "Darkhan", "Erdenet", "Choibalsan", "Mörön",
  "Zuunmod", "Altai", "Khovd", "Sainshand", "Baruun-Urt",
  "Ölgii", "Arvaikheer", "Kharkhorin", "Bulgan", "Tsetserleg"
];

// ---------------------------------------------
// SAVE + LOAD USER STATE
// ---------------------------------------------
function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

function loadUser() {
  return JSON.parse(localStorage.getItem("user"));
}

function clearUser() {
  localStorage.removeItem("user");
}

// ---------------------------------------------
// SHOW LOGGED-IN USER
// ---------------------------------------------
function showUserInfo(name, email, picture) {
  const userBlock = document.getElementById("user-info");
  const weatherBlock = document.getElementById("weather-section");
  const loginBlock = document.getElementById("login-section");

  if (!userBlock) return; // means we are not on weather.html yet

  userBlock.style.display = "block";
  weatherBlock.style.display = "block";
  if (loginBlock) loginBlock.style.display = "none";

  document.getElementById("user-name").textContent = name;
  document.getElementById("user-email").textContent = email || "";
  document.getElementById("user-pic").src = picture || "";
}

// ---------------------------------------------
// GOOGLE LOGIN
// ---------------------------------------------
window.handleCredentialResponse = async (response) => {
  if (!response.credential) return alert("No Google credential returned!");

  try {
    const res = await fetch('/verify-token', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential: response.credential })
    });

    const user = await res.json();
    if (!user || user.error) return alert("Google login failed!");

    saveUser(user);
    window.location.href = "weather.html";
    
  } catch (err) {
    console.error(err);
    alert("Google login error!");
  }
};

// ---------------------------------------------
// LOCAL LOGIN
// ---------------------------------------------
async function loginUser(username, password) {
  try {
    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);

    const res = await fetch(`${backendURL}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData
    });

    const data = await res.json();
    if (!res.ok) return alert(data.detail || "Login failed!");

    // Fetch full user info
    const userRes = await fetch(`${backendURL}/users/${username}`);
    const userData = await userRes.json();

    saveUser(userData);  // save full user object
    window.location.href = "weather.html";

  } catch (err) {
    console.error(err);
    alert("Login failed!");
  }
}

// ---------------------------------------------
// REGISTER USER
// ---------------------------------------------
async function registerUser(user) {
  try {
    const res = await fetch(`${backendURL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });

    const data = await res.json();
    if (!res.ok) return alert(data.detail || "Registration failed!");

    alert("Registered successfully! You can now log in.");
    window.location.href = "index.html";

  } catch (err) {
    console.error(err);
    alert("Registration failed!");
  }
}

// ---------------------------------------------
// LOGOUT
// ---------------------------------------------
window.logout = () => {
  clearUser();
  window.location.href = "index.html";
};

// ---------------------------------------------
// PAGE-SPECIFIC INIT
// ---------------------------------------------
window.onload = () => {
  const user = loadUser();

  // If on weather page, restore user session
  if (document.getElementById("weather-section") && user) {
    showUserInfo(user.name || user.username, user.email, user.picture);
  }

  // Login form only exists on index.html
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await loginUser(
        document.getElementById("loginUsername").value,
        document.getElementById("loginPassword").value
      );
    });
  }

  // Register form only exists on index.html
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = {
        username: document.getElementById("regUsername").value,
        first_name: document.getElementById("regFirstName").value,
        sur_name: document.getElementById("regSurName").value,
        email: document.getElementById("regEmail").value,
        password: document.getElementById("regPassword").value
      };
      await registerUser(user);
    });
  }

  // Autocomplete only exists on weather.html
  const locationInput = document.getElementById("locationInput");
  const dropdown = document.getElementById("dropdown");

  if (locationInput) {
    locationInput.addEventListener("input", () => {
      const value = locationInput.value.toLowerCase();
      dropdown.innerHTML = "";
      if (!value) return dropdown.style.display = "none";

      const filtered = mongoliaCities.filter(c => c.toLowerCase().includes(value));
      filtered.forEach(city => {
        const div = document.createElement("div");
        div.textContent = city;
        div.onclick = () => {
          locationInput.value = city;
          dropdown.style.display = "none";
        };
        dropdown.appendChild(div);
      });

      dropdown.style.display = filtered.length ? "block" : "none";
    });

    document.addEventListener("click", (e) => {
      if (!locationInput.contains(e.target)) dropdown.style.display = "none";
    });
  }
};

// ---------------------------------------------
// WEATHER FETCH
// ---------------------------------------------
window.getWeather = async () => {
  const location = document.getElementById("locationInput").value.trim();
  if (!location) return alert("Pick a city first 💀");

  const weatherInfo = document.getElementById("weatherInfo");
  weatherInfo.innerHTML = "Loading...";

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${location},MN&appid=${apiKey}&units=metric`
    );

    const data = await res.json();
    if (data.cod !== 200) return weatherInfo.innerHTML = "City not found 😑";

    const { name, main, weather } = data;

    weatherInfo.innerHTML = `
      <h2>${name}</h2>
      <img src="https://openweathermap.org/img/wn/${weather[0].icon}@2x.png">
      <p><strong>${weather[0].description}</strong></p>
      <p>Temp: ${main.temp.toFixed(1)}°C</p>
      <p>Feels like: ${main.feels_like.toFixed(1)}°C</p>
      <p>Humidity: ${main.humidity}%</p>
    `;

  } catch (err) {
    console.error(err);
    weatherInfo.innerHTML = "Error loading weather 💀";
  }
};

module.exports = {
  registerUser,
  loginUser,
  getWeather,
  saveUser,
  loadUser,
  clearUser,
  showUserInfo
};
