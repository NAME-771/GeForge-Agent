---
name: mcp-builder
description: Build and configure Model Context Protocol (MCP) servers and clients using mcp==2.3.0 (MCPServer, stdio, SSE, Streamable HTTP).
suite: core
profiles: []
---

# MCP Builder (`mcp==2.3.0`)

## Building Python MCP Servers
- Use `from mcp.server.mcpserver import MCPServer` (note: `mcp.server.fastmcp` was renamed to `MCPServer` in `mcp==2.3.0`).
- Decorate typed Python functions with `@mcp.tool()` and clear docstrings so JSON schemas (`tool.input_schema`) are accurate and self-documenting.
- Support `mcp.run(transport="stdio")` for local CLI servers, `mcp.streamable_http_app()` for modern HTTP servers, and `mcp.sse_app()` for SSE compatibility.

## Connecting in GeForge Agent
- Register servers via `MCPManager` (`mcp_servers.json`) or 1-click presets (`roblox_studio`, `filesystem`).
- In Windows `--windowed` builds, always pass an explicit file FD or `subprocess.DEVNULL` as `errlog` to `stdio_client`, and isolate each `AsyncExitStack` inside its own dedicated `asyncio.Task` to avoid AnyIO cancel-scope deadlocks.
