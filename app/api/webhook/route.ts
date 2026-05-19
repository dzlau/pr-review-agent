import { NextResponse } from "next/server";
import { Sandbox } from "@vercel/sandbox";
import ms from "ms";
import { runPRAgent } from "@/app/workflows/code-review-workflow";
import { start } from "workflow/api";

export async function POST(request: Request) {
  // const commitPayload = await request.json();
  const commitPayload = {
    "repository": {
      
      "html_url": "https://github.com/dzlau/sandbox-test",
    },
    "commits": [
      {
        "id": "4f9fdeca6089880d84ff719c277c4e21fff966d4",
        "modified": [
          "app/page.tsx"
        ]
      }
    ],
  }
  const repoUrl = commitPayload.repository.html_url;
  const gitCommitHash = commitPayload.commits[0].id;
  const modifiedFiles = commitPayload.commits[0].modified;

  // Generate a sandbox


  // run the code review workflow
  start(runPRAgent, [repoUrl, gitCommitHash, modifiedFiles]);



  // // Iterate through modified files anda run code review
  // const codeFeedback = [];
  // for (const file of modifiedFiles) {
  //   const catCommand = await sandbox.runCommand({
  //     cmd: 'cat',
  //     args: [file],
  //   });
  //   const fileContent = await catCommand.stdout();
  //   const feedback = await runPRAgent(fileContent);
  //   codeFeedback.push({ file, feedback });
  // }



  return NextResponse.json({ message: "Commit received" });
}

export async function GET(request: Request) {
  return NextResponse.json({ message: "Hello, world!" });
}