const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const apiUrl = (path) => `${apiBaseUrl}${path}`

export default apiUrl
