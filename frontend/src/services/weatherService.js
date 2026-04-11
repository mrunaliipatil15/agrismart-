const API_KEY = "cf5f50d8e0990f40010cbf2a5e7fb610";

export const getWeather = async (city) => {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
  );

  const data = await res.json();
  return data;
};