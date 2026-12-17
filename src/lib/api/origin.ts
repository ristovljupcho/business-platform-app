export function getApiOrigin(): string {
  const configuredOrigin = process.env.API_ORIGIN?.trim();
  if (!configuredOrigin) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Set API_ORIGIN to the hosted Spring API origin.");
    }
    return "http://localhost:8080";
  }

  const url = URL.parse(configuredOrigin);
  if (!url || !/^https?:\/\/[^\s/@?#\\]+\/?$/i.test(configuredOrigin)) {
    throw new Error("API_ORIGIN must be an HTTP(S) origin without a path.");
  }

  return url.origin;
}
