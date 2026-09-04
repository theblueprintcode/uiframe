import fpPromise from "@fingerprintjs/fingerprintjs";

export async function getOrCreateDeviceId(): Promise<string> {
  if (typeof window === "undefined") return "server-device-id";
  
  const KEY = "engine_device_id";
  let deviceId = localStorage.getItem(KEY);
  
  if (!deviceId) {
    try {
      const fp = await fpPromise.load();
      const result = await fp.get();
      deviceId = result.visitorId;
    } catch (e) {
      // Fallback to random UUID if fingerprinting fails or is blocked
      deviceId = typeof crypto !== 'undefined' && crypto.randomUUID 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }
    
    localStorage.setItem(KEY, deviceId);
  }
  
  return deviceId;
}
