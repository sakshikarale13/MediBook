const axios = require('axios');

// Calls the Python FastAPI analytics microservice.
async function fetchAnalytics() {
  try {
    const { data } = await axios.get(`${process.env.PYTHON_SERVICE_URL || 'http://localhost:8000'}/analytics/summary`, {
      timeout: 4000,
    });
    return { available: true, ...data };
  } catch (e) {
    return { available: false, message: 'Analytics service is offline. Start the Python service on port 8000.' };
  }
}

module.exports = { fetchAnalytics };
