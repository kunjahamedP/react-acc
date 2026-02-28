# Next.js DevTools MCP Setup

## Current Configuration

Your Next.js DevTools MCP is already configured in `.mcp.json`:

```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

## Setup Status

✅ **MCP Server Configuration**: Configured in `.mcp.json`  
✅ **Next.js Version**: 16.0.1 (MCP support built-in)  
✅ **Apollo DevTools**: Configured with new `devtools.enabled` API

## How It Works

For Next.js 16+, the MCP server is **automatically enabled** when you run the development server. No additional setup is required.

## Usage

1. **Start your development server**:

   ```bash
   yarn dev
   ```

   or

   ```bash
   npm run dev
   ```

2. **The MCP server will automatically start** when the Next.js dev server is running

3. **Use Next.js DevTools commands** in your AI assistant:
   - "Next DevTools, what errors are in my Next.js application?"
   - "Next DevTools, show me the structure of my routes"
   - "Next DevTools, what's in the development server logs?"
   - "Next DevTools, analyze my build configuration"

## Features Available

The Next.js DevTools MCP provides access to:

- Real-time application state
- Page metadata and route structure
- Build errors and warnings
- Component hierarchies
- Development server logs
- Performance metrics

## Troubleshooting

If DevTools aren't working:

1. **Ensure dev server is running**: The MCP server only works when `yarn dev` is active
2. **Check MCP server connection**: Verify the MCP server is connected in your IDE
3. **Restart the dev server**: Sometimes a restart is needed after configuration changes
4. **Check Next.js version**: Ensure you're on Next.js 16.0.1 or higher

## Notes

- The MCP server runs on a separate port from your Next.js app
- It only works in development mode (`NODE_ENV !== 'production'`)
- The server exposes application internals for debugging and analysis
