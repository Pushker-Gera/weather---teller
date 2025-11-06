async function getWeather() {
    const location = document.getElementById('location').value.trim();
    const datetime = document.getElementById('datetime').value;
    const result = document.getElementById('result');

    if (!location || !datetime) {
        result.innerHTML = "⚠️ Please enter both location and time!";
        return;
    }

    try {
        // Step 1: Convert location to coordinates using Nominatim API
        const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${location}`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (geoData.length === 0) {
            result.innerHTML = "❌ Location not found!";
            return;
        }

        const lat = geoData[0].lat;
        const lon = geoData[0].lon;

        // Step 2: Fetch weather data using Open-Meteo API
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,windspeed_10m,weathercode`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        // Step 3: Match the closest time
        const targetTime = new Date(datetime);
        const times = weatherData.hourly.time.map(t => new Date(t));
        let closestIndex = 0;
        let minDiff = Infinity;

        for (let i = 0; i < times.length; i++) {
            const diff = Math.abs(times[i] - targetTime);
            if (diff < minDiff) {
                minDiff = diff;
                closestIndex = i;
            }
        }

        const temp = weatherData.hourly.temperature_2m[closestIndex];
        const wind = weatherData.hourly.windspeed_10m[closestIndex];
        const code = weatherData.hourly.weathercode[closestIndex];

        // Weather description (basic)
        const weatherDesc = {
            0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
            45: "Fog", 48: "Depositing rime fog",
            51: "Light drizzle", 61: "Slight rain", 71: "Slight snow", 80: "Rain showers"
        }[code] || "Unknown";

        // Step 4: Show result
        result.innerHTML = `
    <strong>📍 ${location}</strong><br>
        🕒 ${targetTime.toLocaleString()}<br><br>
            🌡️ Temperature: <b>${temp}°C</b><br>
                💨 Wind Speed: <b>${wind} km/h</b><br>
                    ☁️ Condition: <b>${weatherDesc}</b>
                    `;
    } catch (error) {
        result.innerHTML = "⚠️ Error fetching weather data!";
        console.error(error);
    }
}