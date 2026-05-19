import { Sandbox } from "@vercel/sandbox";
import ms from "ms";
export let sandboxID = "";

export async function generateSandbox(repoUrl: string, gitCommitHash: string) {
    'use step'
    const sandbox = await Sandbox.create({
        source: {
            type: "git",
            url: repoUrl
        },
        resources: { vcpus: 4 },
        timeout: ms('10m'),
        ports: [3000],
        runtime: 'node22',
    })
    await sandbox.runCommand({
        cmd: 'git',
        args: ['checkout', gitCommitHash],
    });

    //install dependencies
    sandbox.runCommand({
        cmd: 'pnpm',
        args: ['install'],
        stderr: process.stderr,
        stdout: process.stdout,
    });

    // Use the public 'id' property of the Sandbox instance instead of accessing private 'sandbox'
    sandboxID = sandbox.sandboxId;
    return sandboxID;
}