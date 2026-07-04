const elements = {
 searchInput : document.querySelector("#city-search"),
 searchBtn : document.querySelector("#search-btn button"),
 myLocation : document.querySelector("#my-location .btn"),
 unitToggle : document.querySelector("#unit"),
 city : document.querySelector(".city span"),
 temp : document.querySelector(".temp span"),
 weatherIcon : document.querySelector(".condition-icon img"),
 humidity : document.querySelector(".humidity span"),
 windSpeed : document.getElementById('speed'),
 windDeg : document.getElementById('deg'),
 windGust : document.getElementById('gust'),
 feelsLike : document.querySelector(".feels-like span"),
 forcastCard : document.querySelector(".forcast-card"),
 loading : document.querySelector(".loading"),
 error : document.querySelector(".error-msg"),
}

let currentWeatherData = null;
let currentUnit = "metric";
let currentForecastData = null;

function renderWeather(data){
    elements.city.textContent=data.city;
    elements.temp.textContent = data.temp;
    elements.humidity.textContent = data.humidity;
    elements.windSpeed.textContent = data.windSpeed;
    elements.windDeg.textContent = data.windDeg;
    elements.windGust.textContent = data.windGust;
    elements.feelsLike.textContent = data.feelsLike;
    elements.weatherIcon.src = data.iconUrl;
}


async function fetchWeather(city){
    city = city.trim();
    // Clear old results before starting a new search
    elements.city.textContent = "";
    elements.temp.textContent = "";
    elements.humidity.textContent = "";
    elements.windSpeed.textContent = "";
    elements.windDeg.textContent = "";
    elements.windGust.textContent = "";
    elements.feelsLike.textContent = "";
    elements.weatherIcon.src = "";
    elements.forcastCard.innerHTML = "";
    const apiKey = CONFIG.apiKey;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    
    elements.loading.innerHTML = `<span class="spinner"></span>Loading...`;
    elements.loading.classList.add("active");
    elements.error.classList.remove("active");
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error("City not found");
        }
        const data = await response.json();
        currentWeatherData = data;
        setData(data,currentUnit);
        fetchForcast(data.name);
    }
    catch (error) {
        console.log(error);
        elements.error.classList.add("active");
        elements.error.textContent = "City Not Found. Please check the spelling."
    }
    finally{
        elements.loading.classList.remove("active");
    }
}

function setData(apiData,unit){
    let weatherData;
    if(unit==="metric"){
            weatherData = {
        city: apiData.name,
        temp: `${Math.round(apiData.main.temp)}°C`,
        humidity: `${apiData.main.humidity}%`,
        windSpeed: `${(apiData.wind.speed * 3.6).toFixed(1)} km/h`, 
        windDeg: `${apiData.wind.deg}°`,
        windGust: `${(apiData.wind.gust * 3.6).toFixed(1)} km/h`,
        feelsLike: `${Math.round(apiData.main.feels_like)}°C`,
        iconUrl: `https://openweathermap.org/img/wn/${apiData.weather[0].icon}@2x.png`
    }; 
    }else{
              weatherData = {
        city: apiData.name,
        temp: `${Math.round(apiData.main.temp*9/5+32)}°F`,
        humidity: `${apiData.main.humidity}%`,
        windSpeed: `${(apiData.wind.speed * 2.237).toFixed(1)} mph`, 
        windDeg: `${apiData.wind.deg}°`,
        windGust: `${(apiData.wind.gust * 2.237).toFixed(1)} mph`,
        feelsLike: `${Math.round(apiData.main.feels_like*9/5+32)}°F`,
        iconUrl: `https://openweathermap.org/img/wn/${apiData.weather[0].icon}@2x.png`
    };
    }
    renderWeather(weatherData);
}

elements.unitToggle.addEventListener('click',()=>{
    
    if(currentUnit==="metric"){
        currentUnit="imperial";
        elements.unitToggle.textContent = "°F";
    }
    else{
        currentUnit="metric";
        elements.unitToggle.textContent = "°C";
    }
    if(currentWeatherData){
        setData(currentWeatherData,currentUnit);
    }
    if(currentForecastData){
        setForcastData(currentForecastData, currentUnit); 
    }
})

async function fetchWeatherByCoords(lat,lon){
    
    // Clear old results before starting a new search
    elements.city.textContent = "";
    elements.temp.textContent = "";
    elements.humidity.textContent = "";
    elements.windSpeed.textContent = "";
    elements.windDeg.textContent = "";
    elements.windGust.textContent = "";
    elements.feelsLike.textContent = "";
    elements.weatherIcon.src = "";
    elements.forcastCard.innerHTML = "";

    const apiKey = CONFIG.apiKey;
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    elements.loading.innerHTML = `<span class="spinner"></span>Loading...`;
    elements.loading.classList.add("active");
    elements.error.classList.remove("active");
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error("City not found");
        }
        const data = await response.json();
        currentWeatherData = data;
        setData(data,currentUnit);
        fetchForcast(data.name);
        
    }
    catch (error) {
        console.log(error);
        elements.error.classList.add("active");
        elements.error.textContent = "Unable to fetch weather for your location."
    }
    finally{
        elements.loading.classList.remove("active");
    }


}
elements.searchBtn.addEventListener('click',()=>{

    fetchWeather(elements.searchInput.value);
});

function getLocationSuccess(position){
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    fetchWeatherByCoords(lat,lon);
    
}
function getLocationError(error){
    elements.error.classList.add("active");
    if(error.code === 1){
        elements.error.textContent = "Location permission denied. Please allow location access or search manually.";
    } else {
        elements.error.textContent = "Unable to retrieve your location. Please try searching instead.";
    }
}

elements.myLocation.addEventListener('click',()=>{
    navigator.geolocation.getCurrentPosition(getLocationSuccess, getLocationError);
});

function renderForcastData(data, dayName){
    const div = document.createElement('div');
    div.className = 'forecast-day';
    div.innerHTML = `<p class="date">${dayName}</p>
        <img src="https://openweathermap.org/img/wn/${data.icon}@2x.png" alt="condition">
        <p class="minmaxtemp">${data.maxTemp.toFixed(1)}° / ${data.minTemp.toFixed(1)}°</p>`;
    elements.forcastCard.appendChild(div);
}

function setForcastData(data,unit){
    currentForecastData = data; 
    elements.forcastCard.innerHTML = "";

    const days = {};
    data.list.forEach(entry=>{
        const dateKey = entry.dt_txt.split(" ")[0];
        if(!days[dateKey]){
            days[dateKey] = [];
        }
        days[dateKey].push(entry);
   
    })
    Object.keys(days).forEach(dataKey=>{
        const entries = days[dataKey];
        const temps = entries.map(e=>e.main.temp);
        let minTemp = Math.min(...temps);
        let maxTemp = Math.max(...temps);

        if(unit === "imperial"){
            minTemp = minTemp * 9/5 + 32;
            maxTemp = maxTemp * 9/5 + 32;
        }
        const dayName = new Date(dataKey).toLocaleDateString('en-Us', { weekday: 'short'});
        const iconEntry = entries.find(e => e.dt_txt.includes("12:00:00")) || entries[0];

        renderForcastData({ minTemp, maxTemp, icon: iconEntry.weather[0].icon }, dayName);
    })
}
async function fetchForcast(city){
    const apiKey = CONFIG.apiKey;
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    elements.loading.innerHTML = `<span class="spinner"></span>Loading...`;
    elements.loading.classList.add("active");
    elements.error.classList.remove("active");
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error("City not found");
        }
        const forecastData = await response.json();
        setForcastData(forecastData,currentUnit);
    }catch{
        elements.error.classList.add("active");
        elements.error.textContent = "Unable to fetch forecast data";
    }finally{
        elements.loading.classList.remove("active");
    }
}
elements.searchInput.addEventListener('keydown', (e) => {
    if(e.key === "Enter"){
        fetchWeather(elements.searchInput.value);
    }
});


