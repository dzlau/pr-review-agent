import { generateText } from "ai";
import { generateReviews } from "../steps/generate-review";
import { generateSandbox, sandboxID } from "../steps/generate-sandbox";
import { checkDevServer } from "../steps/check-dev-server";
import { time } from "console";
import { Sandbox } from "@vercel/sandbox";
import ms from "ms";

export async function runPRAgent(repoUrl: string, gitCommitHash: string, modifiedFiles: string[]) {

    "use workflow"
    // generate a sandbox

    console.log('Generating sandbox...')
    await generateSandbox(repoUrl, gitCommitHash)
    console.log('Sandbox created')
    console.log('Generating reviews...')
    // generate reviews for the modified files
    const codeFeedback = await generateReviews(modifiedFiles)
    console.log('Reviews generated')
    console.log('codeFeedback:', codeFeedback)
    console.log('Checking dev server...')
    // go through the code feedback and test
    const devServerFeedback = await checkDevServer()
    
    console.log('devServerFeedback', devServerFeedback)
    console.log('codeFeedback', codeFeedback)

    return {
        codeFeedback,
        devServerFeedback
    }

}