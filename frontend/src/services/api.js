const API_BASE_URL = 'http://localhost:8000';

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = 'Request failed';
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorData.message || `Server error: ${response.status}`;
    } catch (e) {
      errorMessage = `Server error: ${response.status} ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

async function fetchWithErrorHandling(url, options = {}) {
  try {
    const response = await fetch(url, options);
    return await handleResponse(response);
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:8000');
    }
    throw error;
  }
}

export async function getQuizHistory() {
  return await fetchWithErrorHandling(`${API_BASE_URL}/history`);
}

export async function generateQuiz(url) {
  return await fetchWithErrorHandling(`${API_BASE_URL}/generate_quiz`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });
}

export async function getQuizById(id) {
  return await fetchWithErrorHandling(`${API_BASE_URL}/quiz/${id}`);
}

export async function deleteQuiz(id) {
  const response = await fetch(`http://127.0.0.1:8000/quiz/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Failed to delete quiz");
  }

  const result = await response.json();
  console.log("Deleted quiz:", result);
  return result;
}


