export const UNSPLASH_ACCESS_KEY = "sZ9yYeEGTJHkslIDfSlvA22bfRFDiKIHGwmbZg7wB-M";

export interface UnsplashImage {
  id: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  alt_description: string;
  user: {
    name: string;
    username: string;
  };
}

/**
 * Fetch a random image from Unsplash based on a query
 */
export async function getRandomImage(query: string = "dashboard"): Promise<UnsplashImage | null> {
  try {
    const response = await fetch(
      `https://api.unsplash.com/photos/random?query=${query}&client_id=${UNSPLASH_ACCESS_KEY}`,
    );
    if (!response.ok) {
      console.error("Failed to fetch from Unsplash:", response.statusText);
      return null;
    }
    const data = await response.json();
    return data as UnsplashImage;
  } catch (error) {
    console.error("Error fetching image from Unsplash:", error);
    return null;
  }
}

/**
 * Fetch multiple random images from Unsplash based on a query
 */
export async function getMultipleImageUrls(count: number = 5, query: string = "dashboard"): Promise<string[]> {
  try {
    const response = await fetch(
      `https://api.unsplash.com/photos/random?count=${count}&query=${query}&client_id=${UNSPLASH_ACCESS_KEY}`,
    );
    if (!response.ok) {
      console.error("Failed to fetch from Unsplash:", response.statusText);
      return [];
    }
    const data = await response.json();
    return data.map((img: UnsplashImage) => img?.urls?.regular).filter(Boolean);
  } catch (error) {
    console.error("Error fetching images from Unsplash:", error);
    return [];
  }
}
