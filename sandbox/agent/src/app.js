import express from "express";
import morgan from "morgan";
import fs from "fs";
import path from "path";
const WORKING_DIR = "/workspace";

const app = express();

app.use(morgan("dev"));

/*
@route GET /
@desc Health check endpoint to verify that the server is running and responsive.
*/
app.get("/", (req, res) => {
  res.status(200).json({ message: "hello from sandbox agent", status: "ok" });
});

/*
@route GET /list-files
@desc Lists all files in the working directory. This endpoint allows clients to see what files are available for reading or manipulation.
*/

app.get("/list-files", async (req, res) => {
  const elements = await fs.promises.readdir(WORKING_DIR);

  res.status(200).json({ messages: "files in working directory", elements });
});


/*
@route GET /read-files
@desc Reads the content of specified files in the working directory. Clients can specify one or more files to read by providing a comma-separated list in the query parameter.
Example: /read-files?files=file1.txt,file2.txt
*/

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

/*
@route PATCH /update-file
@desc Updates the content of a specified file in the working directory. Clients can specify the file to update and the new content in the request body.
Example request body: { "file": "file1.txt", "content": "New content for the file" }
*/


app.patch("/update-file", async (req, res) => {
const updates = req.body.updates;

if(!updates || !Array.isArray(updates)) {
  return res.status(400).json({ message: "Invalid updates format", status: "error" });
}

const results = await Promise.all(updates.map(async (update) => {
const { file, content } = update;
const filePath = path.join(WORKING_DIR, file);
try {
  await fs.promises.writeFile(filePath, content, "utf-8");
  return { [filePath]: "File updated successfully" };
} catch (err) {
  return { [filePath]: `Error updating file: ${err.message}` };
}
}))
res.status(200).json({ messages: "File update results", results });
});
export default app;
