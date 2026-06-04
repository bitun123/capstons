import express from "express";
import morgan from "morgan";
import fs from "fs";

const WORKING_DIR = "/workspace";

const app = express();

app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({ message: "hello from sandbox agent", status: "ok" });
});

app.get("/list-files", async (req, res) => {
  const elements = await fs.promises.readdir(WORKING_DIR);

  res.status(200).json({ messages: "files in working directory", elements });
});

app.get("/read-files", async (req, res) => {
  const files = req.query.files;

  if (!files) {
    return res
      .status(400)
      .json({ message: "files query parameter is required", status: "error" });
  }

  const fileList = files.split(",");

const result = await Promise.all(
    fileList.map(async (file) => {
      const filePath = `${WORKING_DIR}/${file}`;
      try {
        const content = await fs.promises.readFile(filePath, "utf-8");
        return {
          [filePath]: content,
        };
      } catch (err) {
        return {
          [filePath]: `Error reading file: ${err.message}`,
        };
      }
    }),
  );
  res.status(200).json({ messages: "Content of requested files", files: result });
});

export default app;
