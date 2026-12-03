# PawOS CLI 1.2.1 Command Guide

This guide covers the installed and published npm package `@revantaai/pawos-cli` version **1.2.1**. The global npm listing, `pawos version`, and installed package metadata all report 1.2.1.

## Requirements

- Node.js 20 or newer
- A PawOS account
- A paid PawOS plan for local project work
- Git, a GitHub-cloned project, and a connected GitHub account for `/remote`

## Install

Install the CLI globally with npm:

```bash
npm install -g @revantaai/pawos-cli
```

Check the installed version and available shell commands:

```bash
pawos version
pawos --help
```

To start PawOS:

```bash
pawos
```

PawOS starts in the current folder. Git is optional for local project work. You do not need the PawOS Desktop app or PawOS Web installed.

## Sign in and account commands

```bash
pawos login
pawos status
pawos logout
```

- `pawos login` starts browser authorization and then opens PawOS in the terminal. The CLI does not ask for your password in the terminal.
- `pawos status` displays the signed-in account, plan, usage and connections without changing them.
- `pawos logout` signs out on this computer.

During `pawos login`, open the PawOS address shown in the terminal, sign in, choose **Authorize**, and paste the one-time completion URL back into the terminal. The URL expires after five minutes and works once.

## Commands inside PawOS

Type a command at the PawOS prompt and press Enter.

| Command | Purpose |
|---|---|
| `/code [request]` | Ask PawOS to work on the current local project when started inside a project folder. |
| `/remote <request>` | Ask PawOS to change the connected GitHub repository. The CLI asks before a remote change. |
| `/chat` | Switch to chat without changing project files. |
| `/connections` | List the services PawOS supports and show which are connected to your account. |
| `/connect <name>` | Show where to connect or reconnect a listed service, then check its status. Examples: `/connect jira`, `/connect linear`, `/connect bitbucket`, `/connect vercel`. |
| `/tools` | Show the connected GitHub and Linear tools available to this account. |
| `/mode ask` | Ask before changes and commands. This is the default mode. |
| `/mode auto` | Allow routine local changes and commands without asking. Deletion and Git push still require approval. |
| `/mode plan` | Ask PawOS to inspect the local project and propose a plan without changing it. |
| `/resume` | List recent work that can be resumed. |
| `/resume <number>` | Reopen an item from the resume list. Example: `/resume 2`. |
| `/undo` | Restore files changed by PawOS in its most recent local task. It does not undo commands. |
| `/stop` | Stop development servers started by PawOS. |
| `/attach <file>` | Attach one text file, up to 60 KB, to the next chat message. |
| `/status` | Show account, plan, usage and connections. |
| `/env [tool]` | Read-only diagnostics for supported development tools and environment settings. It does not repair PATH or install software. |
| `/github <request>` | Use supported GitHub repository, issue, pull request and file actions. A comment requires confirmation. |
| `/linear <request>` | Search and read supported Linear issues. A comment requires confirmation. |
| `/work <ticket>` | Start an explicitly authorized local task for a supported GitHub or Linear ticket reference. |
| `/help` | List commands. |
| `/exit` | Leave PawOS. |

## Local project workflow

Change to a project folder, then start PawOS:

```bash
cd path/to/project
pawos
```

The folder can be a Git repository or a regular project folder. Local mode can read and search project files, propose or make file changes, run supported development commands, use PawOS's Git steps, and start or stop a development server. Before its first task in a folder, PawOS asks whether it may read files there.

In the default `ask` mode, file changes are shown before they are applied. Deletion is always confirmed. In `auto` mode, routine operations may proceed without confirmation, while operations that install or change dependencies still ask. Git pushes always ask.

The CLI only runs supported development programs, without a shell. Shell chaining, pipes and redirects are refused. PawOS refuses paths outside the project and files or folders that may contain secrets, including `.env` files, keys, `.git`, installed dependencies and build output.

## GitHub workflow

Use `/remote` to request a change in the selected GitHub repository:

```text
/remote Update the error message shown when sign-in fails
```

PawOS asks for approval before sending the change. It works against the GitHub repository rather than the local working tree, so uncommitted local changes are not included. If repository protection requires it, PawOS may create a branch and pull request. Review the reported files and checks before merging.

The CLI recognizes HTTPS and SSH GitHub remotes. If the current folder has no GitHub remote, `/remote` explains why it cannot proceed; it does not switch to another repository.

## Connected services and MCP tools

Use these commands to inspect and manage supported service connections:

```text
/connections
/connect github
/connect linear
/connect jira
/connect bitbucket
/connect vercel
/tools
```

`/connections` lists the services PawOS supports and their connection state for your account. This can include Jira, Linear, Bitbucket, Vercel and other integrations returned by PawOS. `/connect <name>` works with a service listed there and tells you where its connection is completed. Depending on the integration, setup may happen in PawOS Integrations in a browser or in PawOS Desktop. After completing setup, return to the CLI and press Enter to check its status.

The CLI's `/tools`, `/github`, and `/linear` commands expose the GitHub and Linear actions implemented in this release. Other integrations can appear in `/connections` and may be connected or checked with `/connect`; their availability there does not mean the CLI has commands for every provider action. PawOS performs supported actions with the account's server-side connections, so provider tokens are not passed through the terminal. MCP-backed connection status and tools depend on what PawOS reports for the account and integration. This is not a general-purpose MCP client: the CLI cannot enter arbitrary MCP server URLs or invoke arbitrary tools.

Examples:

```text
/tools
/github repos
/github issues owner/repo open
/github issue owner/repo#12
/github comment owner/repo#12 I tested this and can reproduce it.
/linear issues
/linear search login failure
/linear issue ENG-123
/linear comment ENG-123 I added the reproduction steps.
```

## Terminal controls

- **Enter** sends the current message.
- A line ending in `\` continues onto another line.
- Pasting multiple lines sends them as one message.
- **Up/Down** recalls earlier messages in the session.
- Type-ahead while PawOS works is held until the task finishes; it does not answer approval prompts.
- **Ctrl+C** stops the current task. At the prompt, it clears typed text and asks whether to leave. **Ctrl+D** also exits.

## Published release limitations

The CLI supports connections to all services PawOS returns through `/connections` and `/connect`, including integrations such as Jira, Linear, Bitbucket, and Vercel. The service actions exposed directly in the CLI are limited to the commands implemented here, including GitHub and Linear tools; other provider actions may require PawOS Web or Desktop. MCP-backed availability depends on the account and connected integration. The CLI is not a general-purpose MCP client and cannot connect to arbitrary MCP servers or invoke arbitrary tools. The CLI does not provide a software installation manager or PATH repair; `/env` is read-only. `/work` does not guarantee that every ticket creates a pull request. Autonomous Work beyond the CLI's `/work` workflow may require PawOS Desktop. Plans and billing are managed through PawOS; the CLI does not take payment details.

Local project work has task, time, file-size and command limits. The CLI cannot inspect a running browser page or image. See the [PawOS CLI README](README.md) for detailed behavior, security notes and current limitations.
