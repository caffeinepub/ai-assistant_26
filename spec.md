# AI Assistant

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- AI chat interface with message history
- Writing assistant tools (Draft, Improve, Grammar, Summarize)
- Brainstorming tools (Ideas, Mind Maps, Title Generator, Scenario Planning)
- Conversation storage in backend
- Multiple chat sessions

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
- Backend: store chat sessions and messages, CRUD for conversations
- Frontend: 3-column layout (sidebar, chat, tools), message bubbles, composer input, tool panel with clickable prompts that inject into chat
- Smart canned AI responses based on message content/category
