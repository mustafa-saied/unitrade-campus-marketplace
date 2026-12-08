import "dotenv/config";
import { google } from "googleapis";
import { Readable } from "stream";

const FOLDER_NAME = "UniTrade Images";

const auth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
const drive = google.drive({ version: "v3", auth });

let folderId = process.env.GOOGLE_DRIVE_FOLDER_ID || null;

const getFolder = async () => {
  if (folderId) return folderId;
  const { data } = await drive.files.list({
    q: `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id)",
  });
  if (data.files.length) return (folderId = data.files[0].id);
  const created = await drive.files.create({
    requestBody: { name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" },
    fields: "id",
  });
  return (folderId = created.data.id);
};

export const uploadImage = async (dataUrl) => {
  const match = /^data:(image\/[\w.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) throw Object.assign(new Error("Invalid image"), { name: "ValidationError", errors: { image: { message: "Invalid image" } } });
  const [, mimeType, base64] = match;
  const ext = mimeType.split("/")[1].replace("jpeg", "jpg").replace(/\+.*/, "");

  const { data } = await drive.files.create({
    requestBody: { name: `item-${Date.now()}.${ext}`, parents: [await getFolder()] },
    media: { mimeType, body: Readable.from(Buffer.from(base64, "base64")) },
    fields: "id",
  });
  await drive.permissions.create({ fileId: data.id, requestBody: { role: "reader", type: "anyone" } });
  return { id: data.id, url: `https://drive.google.com/thumbnail?id=${data.id}&sz=w1000` };
};

export const deleteImage = async (fileId) => {
  if (!fileId) return;
  try {
    await drive.files.delete({ fileId });
  } catch (error) {
    console.error("Could not delete Drive file:", error.message);
  }
};