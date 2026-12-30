# ChatABP

Your personal AI sidekick for productivity, learning, and thinking out loud. Built with React, Vite, and Puter.js.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, and preview it with `npm run preview`.

## Included improvements

- Conversation history is persisted in browser local storage.
- Search conversations by title or message text.
- Delete individual conversations.
- Export the active conversation as Markdown.
- Light and dark appearance preference is persisted.
- Follow-up prompts include the existing conversation context in the Puter AI request.
- Welcome composer hands the prompt off to the new conversation once, avoiding duplicate requests.
- Basic Markdown-style response presentation, including headings, emphasis, lists, and fenced code blocks with copy controls.
- Refined responsive layout, accessibility labels, focus states, and reduced-motion support.

## Notes

Conversation data and appearance preference are stored in this browser's local storage. They are not synchronized across browsers or devices. Clearing this site's browser data removes locally saved conversations. AI requests continue to use the existing Puter.js integration.
