import express from "express";
import morgan from "morgan";
import fs from "fs";
import path from "path";
const WORKING_DIR = "/workspace";

const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/*
@route GET /
@desc Health check endpoint to verify that the server is running and responsive.
*/
app.get("/", (req, res) => {
  res.status(200).json({ message: "hello from sandbox agent", status: "ok" });
});

/*
@route GET /list-files
@desc Lists all files in the working directory and its subdirectories. Returns a json object with the file paths relative to the working directory. exclude directories like node_modules and .git , dist etc. the response should be a json object with a property files containing an array of file paths.
eg .{
"files": [
"file1.txt",
"src/file2.txt",
"src/subdir/file3.txt"
]
}
*/

app.get("/list-files", async (req, res) => {
    console.log("LIST FILES API HIT");
  const listFiles = async (dir, baseDir) => {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    const files = []
for(const entry of entries){
  const fullPath = path.join(dir, entry.name);
  const relativePath = path.relative(baseDir, fullPath);
  // Exclude directories like node_modules, .git, dist etc.
  if(entry.isDirectory() && ["node_modules", ".git", "dist"].includes(entry.name)){
    continue;
  }
  if(entry.isDirectory()){
    const subFiles = await listFiles(fullPath, baseDir);
    files.push(...subFiles);
  }else{
    files.push(relativePath);
  }
}
return files;
  };

  try {
    const files = await listFiles(WORKING_DIR, WORKING_DIR);
    res.status(200).json({ message: "Files listed successfully", files });
  } catch (err) {
    res
      .status(500)
      .json({ message: `Error listing files: ${err.message}`, status: "error" });
  }
  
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
     const filePath = path.join(WORKING_DIR,file)
      try {
        const content = await fs.promises.readFile(filePath, "utf-8");
        return {
          [filePath.replace(WORKING_DIR," ")]: content,
        };
      } catch (err) {
        return {
          [filePath.replace(WORKING_DIR," ")]: `Error reading file: ${err.message}`,
        };
      }
    }),
  );
  res
    .status(200)
    .json({ message: "Content of requested files", files: result });
});

/*
 *@route PATCH /update-file
 *@desc Updates the content of a specified file in the working directory. Clients can specify the file to update and the new content in the request body.
 *Example request body: { "file": "file1.txt", "content": "New content for the file" }
 */

app.patch("/update-file", async (req, res) => {
  const updates = req.body.updates;

  if (!updates || !Array.isArray(updates)) {
    return res
      .status(400)
      .json({ message: "Invalid updates format", status: "error" });
  }

  const results = await Promise.all(
    updates.map(async (update) => {
      const { file, content } = update;
      const filePath = path.join(WORKING_DIR, file);
      try {
        await fs.promises.mkdir(path.dirname(filePath),{recursive:true})
        await fs.promises.writeFile(filePath, content, "utf-8");
        return { [filePath]: "File updated successfully" };
      } catch (err) {
        return { [filePath]: `Error updating file: ${err.message}` };
      }
    }),
  );
  res.status(200).json({ messages: "File update results", results });
});

/*
 *@route POST /create-files
 *@desc Creates new files in the working directory with specified content in the request body should contain a property named "files" with a json array of file objects.each object should have a "name" property specifying the file path and a content property specifying the new file content.
 *Example request body: { "files": [ { "name": "file1.txt", "content": "Content for file 1" }, { "name": "file2.txt", "content": "Content for file 2" } ] }
 */

app.post("/create-files", async (req, res) => {
  const files = req.body.files;

  if (!files || !Array.isArray(files)) {
    return res
      .status(400)
      .json({ message: "Invalid files format", status: "error" });
  }

  const results = await Promise.all(
    files.map(async (fileObj) => {
      const { file, content } = fileObj;
      const filePath = path.join(WORKING_DIR, file);
      try {
         await fs.promises.mkdir(path.dirname(filePath),{recursive:true})
        await fs.promises.writeFile(filePath, content, "utf-8");
        return { [filePath]: "File created successfully" };
      } catch (err) {
        return {
          [filePath]: `Error creating file: ${err.message}`,
        };
      }
    }),
  );
  res.status(200).json({ messages: "File creation results", results });
});

export default app;
