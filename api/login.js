
import {
  createSessionToken,
  passwordsMatch,
  SESSION_DURATION
} from "../auth.js";

const COOKIE_NAME = "golf_session";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const sitePassword = process.env.SITE_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!sitePassword || !sessionSecret) {
    console.error(
      "Login unavailable: SITE_PASSWORD or SESSION_SECRET is missing."
    );
    return res.status(503).json({
      success: false,
      message: "Login is temporarily unavailable. Please try again."
    });
  }

  let body;
  try {
    body = req.body;
  } catch (error) {
    if (error?.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: "Invalid request."
      });
    }

    throw error;
  }

  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid request."
      });
    }
  }

  const submittedPassword = body?.password;

  if (
    typeof submittedPassword !== "string" ||
    submittedPassword.length > 200
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid password."
    });
  }

  if (!passwordsMatch(submittedPassword, sitePassword)) {
    return res.status(401).json({
      success: false,
      message: "Password is wrong. Please try again."
    });
  }

  const token = createSessionToken(sessionSecret);
  const forwardedProtocol = req.headers["x-forwarded-proto"];
  const isSecureRequest =
    (typeof forwardedProtocol === "string" &&
      forwardedProtocol.split(",")[0].trim() === "https") ||
    Boolean(req.socket?.encrypted);
  const secureAttribute = isSecureRequest ? "; Secure" : "";

  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION}${secureAttribute}`
  );

  return res.status(200).json({ success: true });
}
