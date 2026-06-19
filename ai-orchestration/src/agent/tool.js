import axios from "axios";
import { tool } from "langchain";
import * as z from "zod";

//tool to list all files in the project directory.
export const listFiles = tool(


  async () => {
  try {
    console.log("Calling API...");

    const response = await axios.get("http://019ee0d5-8dd5-700b-b3ec-1e57f744bbec.agent.localhost/list-files");

    console.log("Success:", response.data);

    return JSON.stringify(response.data.files);
  } catch (error) {
    console.error("ERROR:", error.message);
    console.error("RESPONSE:", error.response?.data);
    throw error;
  }
  },
  {
    name: "list-files",
    description:
      "List all files in the project  directory.this is useful for understanding what files are available to work with. ",
    schema: z.object({}),
  },
);

//tool to read the content of a specific file.
export const readFile = tool(
  async ({ files }) => {
    console.log("============================");
    console.log("using read file tool");
    console.log("============================");

    const response = await axios.get(
      "http://019ee0d5-8dd5-700b-b3ec-1e57f744bbec.agent.localhost/read-files?files=" +
        files.join(","),
    );

    console.log("============================");
    console.log(response.data);
    console.log("============================");
    return JSON.stringify(response.data);
  },
  {
    name: "read-file",
    description:
      "Read the content of a specific fileS. This is useful for understanding the content of a file that are relevant to the task at hand.",
    schema: z.object({
      files: z
        .array(z.string())
        .describe(
          "the list of files absolute path to read.these should be files that were listed using the list-files tool. or created later",
        ),
    }),
  },
);

//tool to update the content and create a new file.
export const updateFile = tool(
  async ({ files }) => {
    console.log("============================");
    console.log("using update file tool");
    console.log("============================");

    const response = await axios.patch(
      "http://019ee0d5-8dd5-700b-b3ec-1e57f744bbec.agent.localhost/update-file",
      {
        updates: files,
      },
    );

    console.log("============================");
    console.log(response);
    console.log("============================");
    return JSON.stringify(response.data.response);
  },
  {
    name: "update-file",
    description:
      "Update the content of a specific file. This is useful for making changes to a file that are relevant to the task at hand. these tool also create a new file if the files by providing a new file name in the file field and the content to be added in the content field. ",
    schema: z.object({
      files: z
        .array(
          z.object({
            file: z
              .string()
              .describe("the absolute path of the file to update"),
            content: z.string().describe("the new content of the file"),
          }),
        )
        .describe("the list of files to update. and their new content. "),
    }),
  },
);
