import { Sandbox } from "@vercel/sandbox";
import { generateText } from "ai";
import { sandboxID } from "./generate-sandbox";

export async function generateReviews(modifiedFiles: string[]) {

    'use step'

    //gather sandbox
    const sandbox = await Sandbox.get({ sandboxId: sandboxID });

    const codeFeedback = [];
    for (const file of modifiedFiles) {
        const catCommand = await sandbox.runCommand({
            cmd: 'cat',
            args: [file],
        });

        const fileContent = await catCommand.stdout();
        const review = await generateText({
            model: 'anthropic/claude-sonnet-4.5',
            providerOptions: {
                gateway: {
                    order: ['bedrock', 'anthropic'],
                },
            },
            system: `
            You are a helpful Pull Request Review Agent. Your task is to review the code and provide feedback on the code
        
            You are to follow the following code review guidelines:
            - Make sure all variables are declared in camel case
            - Prioritze code readability and maintainability
            - Simplify the code as much as possible
            - If there is no feedback return an empty string
            `,
            prompt: `Review the following code and provide feedback ${fileContent}`
        });


        codeFeedback.push({ file, review: review.text });
    }

    return codeFeedback;
}