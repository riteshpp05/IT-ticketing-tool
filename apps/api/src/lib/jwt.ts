import jwt from "jsonwebtoken";

export function checkToken(token: string) {
  const b64string = process.env.SECRET;
  if (!b64string) {
    throw new Error("JWT SECRET environment variable is not configured");
  }
  const buf = Buffer.from(b64string, "base64");
  return jwt.verify(token, buf);
}
