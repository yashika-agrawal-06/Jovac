const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");

function showLoading() {
    loadingIndicator.classList.remove("hidden");
    weatherCard.innerHTML = "";
    errorMessage.classList.add("hidden");
}
function hideLoading() {
    loadingIndicator.classList.add("hidden");
}
function showError(message) {
    hideLoading();
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

function getWeatherText(code) {
    if(code === 0) return "Sunny";
    if(code >= 1 && code <= 3) return "Cloudy";
    if(code >= 51 && code <= 67) return "Rainy";
    if(code >= 71 && code <= 77) return "Snow";
    if(code >= 95) return "Thunderstorm";
    return "Unknown";
}

function renderWeather(city, temp, weatherCode, windSpeed) {
    hideLoading();
    weatherCard.innerHTML = `
        <div class="weather-box">
            <h2>${city}</h2>
            <h3>${temp}°C</h3>
            <p>${getWeatherText(weatherCode)}</p>
            <p>Wind Speed: ${windSpeed} km/h</p>
        </div>
    `;
}

async function fetchWeather(city) {
    if(city === ""){
        showError("Please enter a city");
        return;
    }
    showLoading();
    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );
        const geoData = await geoResponse.json();
        if(!geoData.results){
            throw new Error("City not found");
        }
        const latitude = geoData.results[0].latitude;
        const longitude = geoData.results[0].longitude;
        const cityName = geoData.results[0].name;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );

        const weatherData = await weatherResponse.json();

        renderWeather(
            cityName,
            weatherData.current_weather.temperature,
            weatherData.current_weather.weathercode,
            weatherData.current_weather.windspeed
        );

    } catch(error){
        console.log(error);
        showError("Failed to fetch weather data");
    }
}

searchBtn.addEventListener("click", () => {
    fetchWeather(cityInput.value.trim());
});

cityInput.addEventListener("keyup", (event) => {
    if(event.key === "Enter") {
        fetchWeather(cityInput.value.trim());
    }
});