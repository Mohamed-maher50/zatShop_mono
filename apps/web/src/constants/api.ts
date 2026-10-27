const localApiUrl = "http://localhost:8000/api/v1";

export const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? localApiUrl;
