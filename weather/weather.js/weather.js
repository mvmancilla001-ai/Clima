document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('city-input');
    const searchButton = document.getElementById('search-button');
    const currentWeatherDiv = document.getElementById('current-weather');
    const forecastDiv = document.getElementById('forecast');
    const weatherDataDiv = document.getElementById('weather-data');
    const errorMessage = document.getElementById('error-message');

    const API_KEY = 'f8c511876a1ad638349fbe2581e6a845';
    const BASE_URL = 'https://api.openweathermap.org/data/2.5/';

    async function fetchWeather(city) {
        errorMessage.textContent = '';
        currentWeatherDiv.innerHTML = '';
        forecastDiv.innerHTML = '<h2>Próximos días</h2>';
        weatherDataDiv.style.display = 'none';

        try {
            // Clima actual
            const currentResponse = await fetch(`${BASE_URL}weather?q=${encodeURIComponent(city)},MX&lang=es&units=metric&appid=${API_KEY}`);
            if (!currentResponse.ok) {
                const errorData = await currentResponse.json();
                throw new Error(`Ciudad no encontrada o error: ${errorData.message}`);
            }
            const currentData = await currentResponse.json();
            mostrarClimaActual(currentData);

            // Pronóstico
            const forecastResponse = await fetch(`${BASE_URL}forecast?q=${encodeURIComponent(city)},MX&lang=es&units=metric&appid=${API_KEY}`);
            if (!forecastResponse.ok) throw new Error('No se pudo obtener el pronóstico.');
            const forecastData = await forecastResponse.json();
            mostrarPronostico(forecastData);

            weatherDataDiv.style.display = 'block';
        } catch (error) {
            errorMessage.textContent = `Error: ${error.message}`;
        }
    }

    function mostrarClimaActual(data) {
        const temp = Math.round(data.main.temp);
        const desc = data.weather[0].description;
        const icono = data.weather[0].icon;
        const iconUrl = `http://openweathermap.org/img/wn/${icono}@2x.png`;
        const viento = data.wind ? data.wind.speed : 0;
        const humedad = data.main.humidity;

        currentWeatherDiv.innerHTML = `
            <p class="description">Estado: ${desc.charAt(0).toUpperCase() + desc.slice(1)}</p>
            <h3 class="city-name">Ciudad: ${data.name}, ${data.sys.country}</h3>
            <img src="${iconUrl}" alt="${desc}" class="weather-icon">
            <p class="temperature">Temperatura: ${temp}°C</p>
            <div class="details">
                <p>Viento: ${viento} m/s</p>
                <p>Humedad: ${humedad}%</p>
            </div>
        `;
    }

    function mostrarPronostico(data) {
        const dias = {};
        data.list.forEach(item => {
            const fecha = item.dt_txt.split(' ')[0];
            if (!dias[fecha]) dias[fecha] = { temps: [], icono: item.weather[0].icon };
            dias[fecha].temps.push(item.main.temp);
        });

        let contador = 0;
        for (const fecha in dias) {
            if (contador >= 1 && contador <= 4) {
                const temps = dias[fecha].temps;
                const max = Math.round(Math.max(...temps));
                const min = Math.round(Math.min(...temps));
                const icono = dias[fecha].icono;
                const nombreDia = new Date(fecha).toLocaleDateString('es-MX', { weekday: 'long' });

                const tarjeta = document.createElement('div');
                tarjeta.classList.add('day-card');
                tarjeta.innerHTML = `
                    <strong>${nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1)}</strong>
                    <img src="http://openweathermap.org/img/wn/${icono}.png" alt="Clima" class="weather-icon">
                    <span>${max}°C / ${min}°C</span>
                `;
                forecastDiv.appendChild(tarjeta);
            }
            contador++;
        }
    }

    searchButton.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) fetchWeather(city);
        else errorMessage.textContent = 'Ingresa una ciudad válida.';
    });

    cityInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') searchButton.click();
    });

    fetchWeather('Ciudad de México'); // Clima inicial
});
