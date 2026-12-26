const API = import.meta.env.VITE_BACKEND_URL;

export async function api(endpoint, options = {}) {

    const isFormData = options.body instanceof FormData;

    let response;
    try {
        response = await fetch(`${API}${endpoint}`, {
            credentials: "include",
            ...options,
            headers: {
                ...(isFormData ? {} : { "Content-Type": "application/json" }),
                ...(options.headers || {}),
            },
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "Unable to reach the server. Check your connection and try again.",
                { cause: error }
            );
        }
        throw error;
    }

    let data;
    try {
        data = await response.json();
    } catch {
        if (response.ok) {
            throw new Error("The server returned an invalid response. Please try again.");
        }
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            typeof data?.message === "string" && data.message.trim()
                ? data.message
                : "Something went wrong. Please try again."
        );
    }

    return data;
}