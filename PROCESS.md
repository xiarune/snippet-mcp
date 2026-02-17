## What I Built
I built a simple MCP server that allows an AI coding assistant to save and retrieve code snippets on my local computer. The server creates a ~/snippets folder and writes snippets as text files. I implemented two tools: save_snippet, which writes a file using a provided name, language, and code, and list_snippets, which returns the filenames stored in the folder.

## How Claude Code Helped
Claude Code generated the initial server structure after I prompted it to create an MCP server with two tools. It helped create the package.json file, the server setup using stdio transport, and the file-writing logic using Node’s fs module. I also asked Claude to fix specific problems instead of rewriting everything, which worked much better.

## Debugging Journey
The server connected successfully but the save_snippet tool always returned an error saying the name parameter was missing. The issue was that the tool schema was incorrectly defined, so Claude Code could not pass parameters to the server. I instructed Claude to repair only the schema, and it updated the input schema to proper JSON schema format. After restarting the server, the tool executed successfully.

## How MCP Works
MCP allows an AI to call tools defined by a local server. The AI sends a request through stdio transport to the MCP server, which executes code on the user’s machine and returns a result. In this project, the AI requested the save_snippet tool, the server wrote a file locally, and then returned confirmation.

## What I Would Do Differently
Next time I would start by verifying the tool schema format earlier. I would also add additional tools such as deleting or editing snippets and possibly a search function.
