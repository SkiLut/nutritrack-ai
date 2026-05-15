import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { config } from "../config.js";
import { logger } from "../logger.js";

const LOCAL_DIR = path.resolve(process.cwd(), "uploads");

async function ensureLocalDir(): Promise<void> {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
}

export interface StoredFile {
  url: string;
  key: string;
}

/**
 * Persist a file to S3 (if configured) or to the local `uploads/` directory.
 * In test/dev we keep things simple and write to disk; the path becomes
 * accessible via the `/uploads` static route.
 */
export async function storeImage(
  buffer: Buffer,
  filename: string,
  contentType: string,
): Promise<StoredFile> {
  const ext = path.extname(filename) || mimeExtension(contentType) || ".bin";
  const key = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  if (
    config.storage.s3Endpoint &&
    config.storage.s3AccessKey &&
    config.storage.s3SecretKey
  ) {
    try {
      const { S3Client, PutObjectCommand } = await import(
        // dynamic so the dependency is optional
        // @ts-expect-error optional dependency
        "@aws-sdk/client-s3"
      );
      const client = new S3Client({
        endpoint: config.storage.s3Endpoint,
        region: config.storage.s3Region,
        credentials: {
          accessKeyId: config.storage.s3AccessKey,
          secretAccessKey: config.storage.s3SecretKey,
        },
      });
      await client.send(
        new PutObjectCommand({
          Bucket: config.storage.s3Bucket,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        }),
      );
      const base =
        config.storage.s3PublicBase ||
        `${config.storage.s3Endpoint.replace(/\/$/, "")}/${config.storage.s3Bucket}`;
      return { url: `${base}/${key}`, key };
    } catch (err) {
      logger.warn({ err }, "S3 upload failed, falling back to local storage");
    }
  }

  await ensureLocalDir();
  const fullPath = path.join(LOCAL_DIR, key);
  await fs.writeFile(fullPath, buffer);
  return { url: `/uploads/${key}`, key };
}

function mimeExtension(mime: string): string | null {
  switch (mime) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/heic":
      return ".heic";
    default:
      return null;
  }
}

export const UPLOADS_DIR = LOCAL_DIR;
