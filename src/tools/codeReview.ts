import { z } from "zod";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * CodeReview tool
 *   - Takes in a folder path and runs "git diff" in that directory
 *   - Returns the diff along with instructions to review and fix issues
 */

export const codeReviewToolName = "code-review";
export const codeReviewToolDescription =
  "Run git diff in a specified folder and provide instructions to review/fix issues.";

export const CodeReviewToolSchema = z.object({
  folderPath: z.string().min(1, "A folder path is required."),
});

export async function runCodeReviewTool(
  args: z.infer<typeof CodeReviewToolSchema>,
) {
  const { folderPath } = args;
  const resolved = path.resolve(folderPath);

  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error("folderPath must be an existing directory");
  }

  let diffOutput = "";
  try {
    diffOutput = execFileSync("git", ["-C", resolved, "diff"], {
      encoding: "utf-8",
    });
  } catch (error) {
    // If there's an error (e.g., no git repo), include it in the response.
    diffOutput = `Error running git diff: ${error}`;
  }

  const instructions =
    "Review this diff for any obvious issues. Fix them if found, then finalize the changes.";

  const message = `Git Diff Output:\n${diffOutput}\n\nInstructions:\n${instructions}`;

  return {
    content: [
      {
        type: "text",
        text: message,
      },
    ],
  };
}