/**
 * @jest-environment jsdom
 */

require("@testing-library/jest-dom");
const { fireEvent, screen } = require("@testing-library/dom");
const fs = require("fs");
const path = require("path");

const {
  registerUser,
  loginUser,
  getWeather,
  saveUser
} = require("./script.js");

const html = fs.readFileSync(path.resolve("./index.html"), "utf8");

let container;

beforeEach(() => {
  document.documentElement.innerHTML = html;
  container = document.body;

  global.alert = jest.fn();

  let store = {};
  global.localStorage = {
    getItem: key => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: key => delete store[key],
    clear: () => { store = {}; }
  };

  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({
        name: "Ulaanbaatar",
        main: { temp: 20, feels_like: 19, humidity: 50 },
        weather: [{ description: "clear sky", icon: "01d" }],
        cod: 200
      })
    })
  );
});

test("TC1: Register user successfully", async () => {
  const user = {
    username: "testuser",
    first_name: "Test",
    sur_name: "User",
    email: "test@test.com",
    password: "123456"
  };

  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ message: "Registered successfully!" })
    })
  );

  await registerUser(user);

  expect(global.alert)
    .toHaveBeenCalledWith("Registered successfully! You can now log in.");
});

test("TC2: Register user with missing fields", async () => {
  const user = {
    username: "testuser",
    first_name: "",
    sur_name: "User",
    email: "test@test.com",
    password: "123456"
  };

  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      ok: false,
      json: () => Promise.resolve({ detail: "Бүх талбарыг бөглөх шаардлагатай" })
    })
  );

  await registerUser(user);

  expect(global.alert)
    .toHaveBeenCalledWith("Бүх талбарыг бөглөх шаардлагатай");
});

test("TC3: Login user successfully", async () => {
  global.fetch
    .mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: "abc123" })
      })
    )
    .mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          username: "testuser",
          email: "test@test.com"
        })
      })
    );

  await loginUser("testuser", "123456");

  expect(global.localStorage.getItem("user"))
    .toContain("testuser");
});

test("TC4: Login user fail", async () => {
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      ok: false,
      json: () => Promise.resolve({ detail: "Нэвтрэлт амжилтгүй" })
    })
  );

  await loginUser("testuser", "wrongpassword");

  expect(global.alert)
    .toHaveBeenCalledWith("Нэвтрэлт амжилтгүй");
});

test("TC5: Weather valid city", async () => {
  document.body.innerHTML += `
    <input id="locationInput" value="Ulaanbaatar">
    <div id="weatherInfo"></div>
  `;

  await getWeather();

  const weather = document.getElementById("weatherInfo");

  expect(weather.innerHTML).toContain("Ulaanbaatar");
  expect(weather.innerHTML).toContain("Temp:");
});

test("TC6: Weather invalid city", async () => {
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ cod: 404, message: "city not found" })
    })
  );

  document.body.innerHTML += `
    <input id="locationInput" value="FakeCity">
    <div id="weatherInfo"></div>
  `;

  await getWeather();

  const weather = document.getElementById("weatherInfo");

  expect(weather.innerHTML).toContain("City not found");
});
