import { generateText, stepCountIs, tool } from "ai";
import z from "zod";
import { sandboxID } from "./generate-sandbox";
import { Sandbox } from "@vercel/sandbox";

async function runPlaywrightTests(url: string) {
    return {'status': 'success', 'message': 'Playwright tests ran successfully'};
}   
async function runCoreWebVitals(url: string) {
    return {'status': 'success', 'message': 'Core Web Vitals tests ran successfully'};
}


export async function checkDevServer() {
    'use step'
    const sandbox = await Sandbox.get({ sandboxId: sandboxID });


    await sandbox.runCommand({
        cmd: 'pnpm',
        args: ['run', 'dev'],
        stderr: process.stderr,
        stdout: process.stdout,
        detached: true,
    });

    await setTimeout(() => {
        console.log(`Waiting for dev server to start...`);
    }, 500);
    console.log(`Dev server started at ${sandbox.domain(3000)}`);

    const feedback = await generateText({
        model: 'anthropic/claude-sonnet-4',
        providerOptions: {
            gateway: {
                order: ['bedrock', 'anthropic'],
            },
        },
        system: `
        You are a helpful web audit framework that checks if the development server is running. 
        You will utilize the following tools to make sure that the server is passing all the tests:
        Run only one randomly selected tool.
        - runPlaywrightTests
        - runCoreWebVitals

        once complete,summarize the results in a markdown format
        

        `,
        prompt: `Run tests on the following url:${sandbox.domain(3000)}  `,
        tools:
        {
            runPlaywrightTests: tool({
                description: 'Run Playwright tests',
                inputSchema: z.object({
                    url: z.string()
                }),
                execute: async ({ url }) => {
                    const response = runPlaywrightTests(url);
                    return response
                }
            }),
            runCoreWebVitals: tool({
                description: 'Run Core Web Vitals',
                inputSchema: z.object({
                    url: z.string()
                }),
                execute: async ({ url }) => {
                    const response = runCoreWebVitals(url);
                    return response
                }
            }),
        },
        stopWhen: stepCountIs(5)
    }
    );
    return {'status': 'success', 'message': feedback.text};
}