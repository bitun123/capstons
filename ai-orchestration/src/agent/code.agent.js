import dotenv from "dotenv/config"
import { ChatMistralAI } from "@langchain/mistralai";
import { listFiles,readFile,updateFile } from "./tool.js"
import {createAgent} from "langchain"
console.log(process.env.MISTRAL_API_KEY)
const model = new ChatMistralAI({
    model:"mistral-medium-latest",
    apiKey:process.env.MISTRAL_API_KEY,
    temperature:0.7
})

const agent = createAgent({
model,
tools: [listFiles,readFile,updateFile],
})

await agent.invoke({
    messages:[
        {
            role:"user",
            content:"update the theme of the project to dark to light theme."
        }
    ]
})