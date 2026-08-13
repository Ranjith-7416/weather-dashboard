/* =====================================================
   WEATHERLY
   WEATHER DASHBOARD JAVASCRIPT
===================================================== */


// =====================================================
// API URLs
// =====================================================

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";


// =====================================================
// DOM ELEMENTS
// =====================================================

const cityInput =
    document.getElementById("cityInput");

const searchButton =
    document.getElementById("searchButton");

const locationButton =
    document.getElementById("locationButton");

const loading =
    document.getElementById("loading");

const errorMessage =
    document.getElementById("errorMessage");

const weatherDashboard =
    document.getElementById("weatherDashboard");

const emptyState =
    document.getElementById("emptyState");


// =====================================================
// SEARCH BUTTON
// =====================================================

searchButton.addEventListener(
    "click",
    () => {

        const city =
            cityInput.value.trim();

        if (!city) {

            showError(
                "Please enter a city name."
            );

            return;
        }

        searchCity(city);

    }
);


// =====================================================
// ENTER KEY
// =====================================================

cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            const city =
                cityInput.value.trim();

            if (!city) {

                showError(
                    "Please enter a city name."
                );

                return;
            }

            searchCity(city);

        }

    }
);


// =====================================================
// LOCATION BUTTON
// =====================================================

locationButton.addEventListener(
    "click",
    getUserLocation
);


// =====================================================
// SEARCH CITY
// =====================================================

async function searchCity(city) {

    showLoading();

    clearError();

    try {

        const url =
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response =
            await fetch(url);

        if (!response.ok) {

            throw new Error(
                "Unable to search for the city."
            );

        }

        const data =
            await response.json();


        if (
            !data.results ||
            data.results.length === 0
        ) {

            throw new Error(
                `No location found for "${city}".`
            );

        }


        const location =
            data.results[0];


        await getWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );

    }

    catch (error) {

        showError(
            error.message ||
            "Something went wrong."
        );

    }

    finally {

        hideLoading();

    }

}


// =====================================================
// GET WEATHER
// =====================================================

async function getWeather(
    latitude,
    longitude,
    cityName,
    country
) {

    const url =
        `${WEATHER_API}?latitude=${latitude}` +
        `&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset` +
        `&forecast_days=7` +
        `&timezone=auto`;


    const response =
        await fetch(url);


    if (!response.ok) {

        throw new Error(
            "Unable to get weather information."
        );

    }


    const data =
        await response.json();


    displayWeather(
        data,
        cityName,
        country
    );

}


// =====================================================
// DISPLAY WEATHER
// =====================================================

function displayWeather(
    data,
    cityName,
    country
) {

    emptyState.classList.add("hidden");

    weatherDashboard.classList.remove("hidden");


    // -------------------------------------------------
    // LOCATION
    // -------------------------------------------------

    document.getElementById(
        "locationName"
    ).textContent = cityName;


    document.getElementById(
        "locationCountry"
    ).textContent =
        country || data.timezone;


    // -------------------------------------------------
    // DATE
    // -------------------------------------------------

    updateDate(
        data.current.time
    );


    // -------------------------------------------------
    // CURRENT WEATHER
    // -------------------------------------------------

    const current =
        data.current;


    const weatherInfo =
        getWeatherInfo(
            current.weather_code
        );


    document.getElementById(
        "weatherIcon"
    ).textContent =
        weatherInfo.icon;


    document.getElementById(
        "weatherDescription"
    ).textContent =
        weatherInfo.description;


    document.getElementById(
        "temperature"
    ).textContent =
        Math.round(
            current.temperature_2m
        );


    document.getElementById(
        "feelsLike"
    ).textContent =
        `${Math.round(
            current.apparent_temperature
        )}°C`;


    document.getElementById(
        "humidity"
    ).textContent =
        `${current.relative_humidity_2m}%`;


    document.getElementById(
        "wind"
    ).textContent =
        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    document.getElementById(
        "precipitation"
    ).textContent =
        `${current.precipitation} mm`;


    document.getElementById(
        "daylight"
    ).textContent =
        current.is_day === 1
            ? "Day"
            : "Night";


    // -------------------------------------------------
    // SUN
    // -------------------------------------------------

    const sunrise =
        data.daily.sunrise[0];

    const sunset =
        data.daily.sunset[0];


    document.getElementById(
        "sunrise"
    ).textContent =
        formatTime(sunrise);


    document.getElementById(
        "sunset"
    ).textContent =
        formatTime(sunset);


    updateSunProgress(
        sunrise,
        sunset
    );


    // -------------------------------------------------
    // FORECAST
    // -------------------------------------------------

    displayForecast(
        data.daily
    );


    // -------------------------------------------------
    // EXTRA INFORMATION
    // -------------------------------------------------

    const maxTemp =
        data.daily.temperature_2m_max[0];

    const minTemp =
        data.daily.temperature_2m_min[0];

    const rainChance =
        data.daily
            .precipitation_probability_max[0];

    const maxWind =
        data.daily
            .wind_speed_10m_max[0];


    document.getElementById(
        "temperatureRange"
    ).textContent =
        `${Math.round(minTemp)}° / ${Math.round(maxTemp)}°C`;


    document.getElementById(
        "rainChance"
    ).textContent =
        `${rainChance}%`;


    document.getElementById(
        "maxWind"
    ).textContent =
        `${Math.round(maxWind)} km/h`;

}


// =====================================================
// FORECAST
// =====================================================

function displayForecast(
    daily
) {

    const forecast =
        document.getElementById(
            "forecast"
        );


    forecast.innerHTML = "";


    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {

        const date =
            new Date(
                `${daily.time[i]}T12:00:00`
            );


        const weatherInfo =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const dayName =
            i === 0
                ? "Today"
                : date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );


        const maxTemp =
            Math.round(
                daily.temperature_2m_max[i]
            );


        const minTemp =
            Math.round(
                daily.temperature_2m_min[i]
            );


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "forecast-card";


        card.innerHTML = `

            <div class="forecast-day">
                ${dayName}
            </div>

            <div class="forecast-icon">
                ${weatherInfo.icon}
            </div>

            <div class="forecast-description">
                ${weatherInfo.description}
            </div>

            <div class="forecast-temperature">
                ${maxTemp}°
                <span>
                    / ${minTemp}°
                </span>
            </div>

        `;


        forecast.appendChild(card);

    }

}


// =====================================================
// WEATHER CODE
// =====================================================

function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            icon: "☀️",
            description: "Clear sky"
        },

        1: {
            icon: "🌤️",
            description: "Mainly clear"
        },

        2: {
            icon: "⛅",
            description: "Partly cloudy"
        },

        3: {
            icon: "☁️",
            description: "Overcast"
        },

        45: {
            icon: "🌫️",
            description: "Fog"
        },

        48: {
            icon: "🌫️",
            description: "Rime fog"
        },

        51: {
            icon: "🌦️",
            description: "Light drizzle"
        },

        53: {
            icon: "🌦️",
            description: "Moderate drizzle"
        },

        55: {
            icon: "🌧️",
            description: "Heavy drizzle"
        },

        61: {
            icon: "🌧️",
            description: "Light rain"
        },

        63: {
            icon: "🌧️",
            description: "Moderate rain"
        },

        65: {
            icon: "🌧️",
            description: "Heavy rain"
        },

        71: {
            icon: "🌨️",
            description: "Light snow"
        },

        73: {
            icon: "🌨️",
            description: "Moderate snow"
        },

        75: {
            icon: "❄️",
            description: "Heavy snow"
        },

        80: {
            icon: "🌦️",
            description: "Rain showers"
        },

        81: {
            icon: "🌦️",
            description: "Moderate showers"
        },

        82: {
            icon: "⛈️",
            description: "Heavy showers"
        },

        95: {
            icon: "⛈️",
            description: "Thunderstorm"
        },

        96: {
            icon: "⛈️",
            description:
                "Thunderstorm with hail"
        },

        99: {
            icon: "⛈️",
            description:
                "Heavy thunderstorm"
        }

    };


    return (
        weatherCodes[code] ||
        {
            icon: "🌤️",
            description: "Unknown weather"
        }
    );

}


// =====================================================
// UPDATE DATE
// =====================================================

function updateDate(
    dateString
) {

    const date =
        new Date(dateString);


    document.getElementById(
        "currentDay"
    ).textContent =
        date.toLocaleDateString(
            "en-US",
            {
                weekday: "long"
            }
        );


    document.getElementById(
        "currentDate"
    ).textContent =
        date.toLocaleDateString(
            "en-US",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

}


// =====================================================
// FORMAT TIME
// =====================================================

function formatTime(
    dateTime
) {

    const date =
        new Date(dateTime);


    return date.toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        }
    );

}


// =====================================================
// SUN PROGRESS
// =====================================================

function updateSunProgress(
    sunrise,
    sunset
) {

    const now =
        new Date();


    const sunriseTime =
        new Date(sunrise);


    const sunsetTime =
        new Date(sunset);


    const total =
        sunsetTime - sunriseTime;


    const elapsed =
        now - sunriseTime;


    let percentage =
        (elapsed / total) * 100;


    percentage =
        Math.max(
            0,
            Math.min(
                100,
                percentage
            )
        );


    document.getElementById(
        "sunProgress"
    ).style.width =
        `${percentage}%`;

}


// =====================================================
// USER LOCATION
// =====================================================

function getUserLocation() {

    if (!navigator.geolocation) {

        showError(
            "Geolocation is not supported by your browser."
        );

        return;

    }


    showLoading();

    clearError();


    navigator.geolocation.getCurrentPosition(

        async (position) => {

            try {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;


                await getWeather(
                    latitude,
                    longitude,
                    "Your Location",
                    ""
                );

            }

            catch (error) {

                showError(
                    error.message ||
                    "Unable to get your location weather."
                );

            }

            finally {

                hideLoading();

            }

        },


        () => {

            hideLoading();

            showError(
                "Location permission was denied. Search for a city instead."
            );

        }

    );

}


// =====================================================
// LOADING
// =====================================================

function showLoading() {

    loading.classList.remove(
        "hidden"
    );

}


function hideLoading() {

    loading.classList.add(
        "hidden"
    );

}


// =====================================================
// ERROR
// =====================================================

function showError(
    message
) {

    errorMessage.textContent =
        message;

    errorMessage.classList.remove(
        "hidden"
    );

}


function clearError() {

    errorMessage.textContent = "";

    errorMessage.classList.add(
        "hidden"
    );

}


// =====================================================
// DEFAULT CITY
// =====================================================

// Load a default city when the page opens.

searchCity("Chennai");