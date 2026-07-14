import axios from 'axios';

const BASE_URL = 'https://api.weather-ai.co/v1';

/**
 * Fetches weather data for given coordinates from the WeatherAI API.
 * 
 * @param {number|string} lat - Latitude
 * @param {number|string} lon - Longitude
 * @returns {Promise<Object>} The API response data
 */
export const getWeather = async (lat, lon) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;

  if (!apiKey || apiKey === 'YOUR_API_KEY') {
    throw new Error('API key is not configured. Please set a valid VITE_WEATHER_API_KEY in your .env file.');
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        days: 7,
        units: 'metric',
        ai: true,
      },
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      if (error.response.status === 401) {
        throw new Error('Unauthorized: The API key provided is invalid or expired.');
      }
      if (error.response.status === 400 || error.response.status === 422) {
        throw new Error('Invalid Coordinates: Please enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      }
      throw new Error(error.response.data?.message || 'Failed to fetch weather data from server.');
    } else if (error.request) {
      // The request was made but no response was received
      throw new Error('Network Error: Could not connect to the WeatherAI service. Please check your internet connection.');
    } else {
      // Something happened in setting up the request that triggered an Error
      throw new Error(error.message || 'An unexpected error occurred. Please try again.');
    }
  }
};
