import axios from "axios"
import {tool} from "langchain"
import * as z from "zod"

//tool to list all files in the project directory.
export const listFiles = tool( 
    async ({
        paths: []
    }) =>{
        const response  = await axios.get("http://019ecc56-80c2-711a-a9dc-0cb6d9fa39b4.agent.localhost/list-files")
        return JSON.stringify(response.data.files)
    },{
        name:"list-files",
        description:"List all files in the project  directory.this is useful for understanding what files are available to work with. ",
        inputSchema:z.object({})
    }
)

//tool to read the content of a specific file.
export const readFile = tool(
    async ({files:[]})=>{
        const response = await axios.get("http://019ecc56-80c2-711a-a9dc-0cb6d9fa39b4.agent.localhost/read-files?files=" + files.join(","))
        return JSON.stringify(response.data)
    },{
        name:"read-file",
        description:"Read the content of a specific fileS. This is useful for understanding the content of a file that are relevant to the task at hand.",
        inputSchema:z.object({
            files: z.array(z.string()).describe("the list of files absolute path to read.these should be files that were listed using the list-files tool. or created later")
        })
    }
)

//tool to update the content and create a new file.
export const updateFile = tool(
    async ({files})=>{
        const response = await axios.post("http://019ecc56-80c2-711a-a9dc-0cb6d9fa39b4.agent.localhost/update-file",{
            updates:files
        })
        return JSON.stringify(response.data.response)
    },{
        name:"update-file",
        description:"Update the content of a specific file. This is useful for making changes to a file that are relevant to the task at hand. these tool also create a new file if the files by providing a new file name in the file field and the content to be added in the content field. ",
        inputSchema:z.object({
            files: z.array(z.object({
                file:z.string().describe("the absolute path of the file to update"),
                content:z.string().describe("the new content of the file")
            })).describe("the list of files to update. and their new content. ")
        })
    }
)
