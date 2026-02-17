/**
 * Snippet MCP Server
 *
 * A Model Context Protocol server that provides two tools:
 * - save_snippet: Save code snippets to ~/snippets folder
 * - list_snippets: List all saved snippets
 */

// ============================================
// DEPENDENCIES
// ============================================

// Node.js built-in modules for file system operations
const fs = require("fs");
const path = require("path");
const os = require("os");
const { z } = require("zod");

// ============================================
// CONFIGURATION
// ============================================

// Define the snippets directory in user's home folder
const SNIPPETS_DIR = path.join(os.homedir(), "snippets");

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Ensures the snippets directory exists
 * Creates it if it doesn't exist
 */
function ensureSnippetsDir() {
  if (!fs.existsSync(SNIPPETS_DIR)) {
    fs.mkdirSync(SNIPPETS_DIR, { recursive: true });
  }
}

/**
 * Sanitizes a filename by removing unsafe characters
 * Prevents path traversal attacks and invalid filenames
 */
function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}

// ============================================
// TOOL HANDLERS
// ============================================

/**
 * Handles the save_snippet tool
 * Creates a text file with the code content
 */
function handleSaveSnippet(args) {
  // Validate required parameters
  if (!args.name || typeof args.name !== "string") {
    return { error: "Parameter 'name' is required and must be a string" };
  }
  if (!args.language || typeof args.language !== "string") {
    return { error: "Parameter 'language' is required and must be a string" };
  }
  if (!args.code || typeof args.code !== "string") {
    return { error: "Parameter 'code' is required and must be a string" };
  }

  // Ensure the snippets directory exists
  ensureSnippetsDir();

  // Build the filename: name-language.txt
  const safeName = sanitizeFilename(args.name);
  const safeLanguage = sanitizeFilename(args.language);
  const filename = `${safeName}-${safeLanguage}.txt`;
  const filepath = path.join(SNIPPETS_DIR, filename);

  // Write the code content to the file
  fs.writeFileSync(filepath, args.code, "utf8");

  return {
    success: true,
    message: `Snippet saved successfully as '${filename}'`,
    path: filepath
  };
}

/**
 * Handles the list_snippets tool
 * Returns a list of all snippet filenames
 */
function handleListSnippets() {
  // Ensure the snippets directory exists
  ensureSnippetsDir();

  // Read directory contents
  const files = fs.readdirSync(SNIPPETS_DIR);

  // Filter to only include .txt files (our snippet format)
  const snippets = files.filter(file => file.endsWith(".txt"));

  return {
    success: true,
    count: snippets.length,
    snippets: snippets
  };
}

// ============================================
// MCP SERVER SETUP
// ============================================

/**
 * Main async function to start the MCP server
 * Uses dynamic import because @modelcontextprotocol/sdk is an ES module
 */
async function main() {
  // Dynamic import of the MCP SDK (ES module)
  const { McpServer } = await import("@modelcontextprotocol/sdk/server/mcp.js");
  const { StdioServerTransport } = await import("@modelcontextprotocol/sdk/server/stdio.js");

  // Create the MCP server instance with metadata
  const server = new McpServer({
    name: "snippet-mcp",
    version: "1.0.0"
  });

  // ============================================
  // TOOL DEFINITIONS
  // ============================================

  /**
   * Register the save_snippet tool
   * This tool saves a code snippet to a file
   */
  server.registerTool(
    "save_snippet",
    {
      description: "Save a code snippet to the ~/snippets folder. Creates the folder if it doesn't exist.",
      inputSchema: z.object({
        name: z.string().describe("A descriptive name for the snippet (e.g., 'bubble-sort')"),
        language: z.string().describe("The programming language (e.g., 'python', 'javascript')"),
        code: z.string().describe("The actual code content to save")
      })
    },
    async (args) => {
      // Wrap in try-catch so server never crashes
      try {
        const result = handleSaveSnippet(args);

        if (result.error) {
          return {
            content: [{ type: "text", text: `Error: ${result.error}` }],
            isError: true
          };
        }

        return {
          content: [{ type: "text", text: result.message }]
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error saving snippet: ${error.message}` }],
          isError: true
        };
      }
    }
  );

  /**
   * Register the list_snippets tool
   * This tool lists all saved snippets
   */
  server.registerTool(
    "list_snippets",
    {
      description: "List all code snippets saved in the ~/snippets folder.",
      inputSchema: z.object({})
    },
    async () => {
      // Wrap in try-catch so server never crashes
      try {
        const result = handleListSnippets();

        if (result.count === 0) {
          return {
            content: [{ type: "text", text: "No snippets found. Use save_snippet to create one." }]
          };
        }

        const list = result.snippets.join("\n");
        return {
          content: [{ type: "text", text: `Found ${result.count} snippet(s):\n${list}` }]
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing snippets: ${error.message}` }],
          isError: true
        };
      }
    }
  );

  // ============================================
  // START THE SERVER
  // ============================================

  // Create stdio transport for communication
  const transport = new StdioServerTransport();

  // Connect the server to the transport and start listening
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol messages)
  console.error("Snippet MCP server running on stdio");
}

// ============================================
// ENTRY POINT
// ============================================

// Start the server and handle any fatal errors
main().catch((error) => {
  console.error("Fatal error starting server:", error);
  process.exit(1);
});
