# Snippet MCP Server

This project is a simple Model Context Protocol (MCP) server that adds a code snippet library capability to AI coding tools such as Claude Code. The server allows the AI to save and retrieve code snippets directly on the local machine.

The server provides two tools:
- save_snippet: saves a code snippet to a local ~/snippets directory
- list_snippets: returns a list of saved snippets

Installation:
1. Clone or download the project
2. Run `npm install`
3. Add the server using:
   claude mcp add --transport stdio snippet-mcp -- node /full/path/to/index.js

Usage examples:
- Save a snippet by asking the AI to use the save_snippet tool with a name, language, and code
- Retrieve snippets by asking the AI to use the list_snippets tool

Limitations:
The server only stores plain text files and does not support editing or deleting snippets yet.
