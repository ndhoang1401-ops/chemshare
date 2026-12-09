import { spawn } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chmod, mkdir, stat, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const directUrl = process.env.DIRECT_URL;

if (!directUrl) {
  throw new Error("DIRECT_URL is required to create a database backup.");
}

const database = new URL(directUrl);
if (!["postgres:", "postgresql:"].includes(database.protocol)) {
  throw new Error("DIRECT_URL must use the PostgreSQL protocol.");
}

const backupDirectory = path.resolve(
  process.env.CHEMSHARE_BACKUP_DIR ??
    path.join(homedir(), ".chemshare", "backups"),
);
const relativeBackupPath = path.relative(projectRoot, backupDirectory);
if (
  relativeBackupPath === "" ||
  (!relativeBackupPath.startsWith(`..${path.sep}`) &&
    relativeBackupPath !== ".." &&
    !path.isAbsolute(relativeBackupPath))
) {
  throw new Error("Backup directory must be outside the project repository.");
}

const sslMode = database.searchParams.get("sslmode") ?? "prefer";
const allowedSslModes = new Set([
  "disable",
  "allow",
  "prefer",
  "require",
  "verify-ca",
  "verify-full",
]);
if (!allowedSslModes.has(sslMode)) {
  throw new Error("DIRECT_URL contains an unsupported PostgreSQL sslmode.");
}

const connectionEnv = {
  ...process.env,
  PGHOST: database.hostname.replace(/^\[|\]$/g, ""),
  PGPORT: database.port || "5432",
  PGUSER: decodeURIComponent(database.username),
  PGPASSWORD: decodeURIComponent(database.password),
  PGDATABASE: decodeURIComponent(database.pathname.replace(/^\//, "")),
  PGSSLMODE: sslMode,
  PGCONNECT_TIMEOUT: "15",
  PGAPPNAME: "chemshare-backup",
};
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = path.join(
  backupDirectory,
  `chemshare-${timestamp}-${randomUUID()}.dump`,
);

await mkdir(backupDirectory, { recursive: true, mode: 0o700 });
if (process.platform !== "win32") {
  await chmod(backupDirectory, 0o700);
}

try {
  await new Promise((resolve, reject) => {
    const process = spawn(
      "pg_dump",
      ["--format=custom", "--no-owner", "--no-acl", "--file", backupPath],
      { env: connectionEnv, stdio: ["ignore", "ignore", "pipe"] },
    );
    let stderr = "";

    process.stderr.setEncoding("utf8");
    process.stderr.on("data", (chunk) => {
      stderr = `${stderr}${chunk}`.slice(-4000);
    });
    process.once("error", (error) => {
      if ("code" in error && error.code === "ENOENT") {
        reject(
          new Error(
            "pg_dump was not found. Install PostgreSQL command-line tools and retry.",
          ),
        );
        return;
      }
      reject(error);
    });
    process.once("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(
        new Error(
          `pg_dump exited with code ${code}.${stderr ? `\n${stderr.trim()}` : ""}`,
        ),
      );
    });
  });

  const backupStat = await stat(backupPath);
  if (backupStat.size === 0) {
    throw new Error("pg_dump created an empty backup file.");
  }
  if (process.platform !== "win32") {
    await chmod(backupPath, 0o600);
  }
  console.log(
    `Database backup created: ${backupPath} (${backupStat.size} bytes).`,
  );
} catch (error) {
  await unlink(backupPath).catch((unlinkError) => {
    if (unlinkError.code !== "ENOENT") throw unlinkError;
  });
  throw error;
}
