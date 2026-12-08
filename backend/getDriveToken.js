import http from "http";
import dotenv from "dotenv";
import { google } from "googleapis";

dotenv.config();
const REDIRECT = "http://localhost:3001/oauth2callback";
const client = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, REDIRECT);

const url = client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: ["https://www.googleapis.com/auth/drive.file"],
});
console.log("Open this link in your browser and allow access:\n\n" + url + "\n");

http
  .createServer(async (req, res) => {
    const code = new URL(req.url, "http://localhost:3001").searchParams.get("code");
    if (!code) return res.end("Waiting for Google...");
    const { tokens } = await client.getToken(code);
    res.end("Done! You can close this tab and return to the terminal.");
    console.log("GOOGLE_REFRESH_TOKEN=" + tokens.refresh_token);
    process.exit(0);
  })
  .listen(3001);
