# Thunderbird AI Gmail Stars - Claude Code Documentation

## Project Overview

This is a Mozilla Thunderbird extension that intelligently identifies and stars important emails from Gmail using Claude AI. The extension analyzes incoming messages in real-time, evaluating sender information, subject lines, and email body content to distinguish important communications from marketing, sales, and non-work related emails.

## Core Functionality

### Message Processing Flow

1. **Message Reception**: The extension monitors for new Gmail messages using the `messages.onNewMailReceived` event
2. **Content Extraction**: Extracts sender email, subject line, and message body
3. **AI Analysis**: Sends extracted content to Claude API for importance evaluation
4. **Confidence Scoring**: Claude returns an importance confidence score (0-100)
5. **Auto-Starring**: If confidence > 90%, automatically stars the message using the `messages.update()` API

### AI Analysis Criteria

The Claude AI model evaluates messages based on:
- **Sender Relevance**: Professional vs. marketing/automated senders
- **Subject Importance**: Work-related topics vs. promotional content
- **Body Content**: Actionable information vs. sales/marketing material
- **Urgency Indicators**: Time-sensitive requests or important notifications

Messages are filtered out if they are:
- Marketing or promotional emails
- Sales outreach
- Non-work related newsletters
- Automated notifications without actionable content

## Technical Architecture

### Technology Stack

- **Thunderbird MailExtensions API** (Manifest V3)
- **Claude API** (Anthropic)
- **JavaScript ES6 Modules**
- **WebExtension APIs**

### Required Permissions

```json
{
  "permissions": [
    "messagesRead",      // Read message content
    "messagesMove",      // Update message flags (star)
    "accountsRead",      // Access Gmail account information
    "storage"            // Store API keys and settings
  ]
}
```

### Project Structure

```
thunderbird-ai-gmail-stars/
├── manifest.json              # Extension configuration
├── background/
│   ├── background.js          # Main event listener and orchestration
│   └── claudeAnalyzer.js      # Claude API integration
├── config/
│   └── options.html           # Settings page for API key configuration
│   └── options.js             # Options page logic
├── icons/
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-48.png
│   └── icon-128.png
├── lib/
│   └── utils.js               # Shared utility functions
└── README.md                  # User-facing documentation
```

## Key APIs and Methods

### Thunderbird MailExtensions APIs

#### messages.onNewMailReceived
Monitors for new incoming messages across all folders (Gmail uses IMAP).

```javascript
messenger.messages.onNewMailReceived.addListener(
  async (folder, messages) => {
    // Process new messages
  },
  { monitorAllFolders: true }
);
```

#### messages.getFull()
Retrieves complete message content including headers and body.

```javascript
const fullMessage = await messenger.messages.getFull(messageId);
```

#### messages.update()
Updates message properties, including the flagged (starred) status.

```javascript
await messenger.messages.update(messageId, {
  flagged: true  // Star the message
});
```

### Claude API Integration

The extension uses the Claude API (Anthropic) with a structured prompt to analyze message importance.

**Endpoint**: `https://api.anthropic.com/v1/messages`

**Model**: `claude-3-5-sonnet-20241022` (or latest available)

**Prompt Structure**:
```
You are an email importance classifier. Analyze the following email and determine if it's important work-related communication.

Sender: {sender}
Subject: {subject}
Body: {body}

Respond with ONLY a JSON object in this format:
{
  "importance": <0-100>,
  "reasoning": "<brief explanation>"
}

Mark as important (>90) if it contains actionable work items, important decisions, or time-sensitive information.
Mark as unimportant (<90) if it's marketing, sales, newsletters, or automated notifications.
```

## Development Best Practices

### 1. Manifest Configuration

Use Manifest V3 for modern Thunderbird compatibility (128+):

```json
{
  "manifest_version": 3,
  "name": "AI Gmail Stars",
  "version": "1.0.0",
  "browser_specific_settings": {
    "gecko": {
      "id": "[email protected]",
      "strict_min_version": "128.0"
    }
  }
}
```

### 2. Background Scripts as ES6 Modules

Enable modern JavaScript features:

```json
{
  "background": {
    "scripts": ["background/background.js"],
    "type": "module"
  }
}
```

### 3. Error Handling

- **API Rate Limits**: Implement exponential backoff for Claude API calls
- **Network Failures**: Gracefully handle offline scenarios
- **Invalid Responses**: Validate Claude API responses before processing
- **Message Access**: Handle cases where messages are moved/deleted before processing

### 4. Performance Considerations

- **Batching**: Consider batching multiple messages for analysis (with user setting)
- **Caching**: Cache sender analysis to avoid re-analyzing known senders
- **Throttling**: Limit concurrent API calls to avoid overwhelming the Claude API
- **Background Processing**: All processing happens in background script to avoid UI blocking

### 5. Security Best Practices

- **API Key Storage**: Use `storage.sync` to securely store Claude API key
- **Input Sanitization**: Sanitize message content before sending to Claude API
- **Minimum Permissions**: Request only necessary permissions
- **Content Security**: Never expose API keys in client-side code

### 6. Testing Considerations

- Test with various email types (work, marketing, sales, personal)
- Test edge cases (empty messages, very long messages, attachments)
- Test IMAP sync scenarios (offline, delayed sync)
- Test with multiple Gmail accounts
- Validate confidence scoring accuracy

## Known Limitations & Edge Cases

### IMAP Synchronization
Gmail uses IMAP, which has known issues with `onNewMailReceived`:
- Event may fire for moved/copied messages (Bug 1716051)
- Filter actions may cause duplicate events (Bug 1881532)
- **Solution**: Track processed message IDs to avoid duplicate analysis

### Message Content Access
- HTML emails require parsing to extract plain text
- Some messages may have no body (calendar invites, etc.)
- **Solution**: Implement robust content extraction with fallbacks

### API Cost Management
- Each message analysis costs API tokens
- High email volume = high costs
- **Solution**: Implement user-configurable filters (e.g., only analyze inbox, skip known senders)

## Configuration and Settings

### User-Configurable Options

1. **Claude API Key**: Required for functionality
2. **Confidence Threshold**: Adjustable (default: 90)
3. **Account Filter**: Which Gmail accounts to monitor
4. **Folder Filter**: Which folders to monitor (default: Inbox only)
5. **Known Sender Cache**: Enable/disable sender caching
6. **Max Daily API Calls**: Budget protection

## Debugging and Troubleshooting

### Enable Debug Logging

Access Thunderbird's Browser Console:
- Tools > Developer Tools > Browser Console
- Or Ctrl+Shift+J (Windows/Linux) / Cmd+Shift+J (Mac)

### Common Issues

1. **Messages not being starred**
   - Check API key configuration
   - Verify permissions are granted
   - Check Browser Console for errors
   - Confirm confidence threshold settings

2. **Too many/few messages starred**
   - Adjust confidence threshold
   - Review Claude prompt tuning
   - Check message type filters

3. **High API costs**
   - Enable sender caching
   - Reduce monitored folders
   - Set daily API call limits

## Future Enhancement Ideas

- **Machine Learning Feedback Loop**: Learn from user un-starring actions
- **Custom Rules**: Allow user-defined rules in addition to AI
- **Multi-Label Support**: Beyond just starring, apply custom labels
- **Batch Processing**: Process existing emails on installation
- **Analytics Dashboard**: Show statistics on analyzed vs. starred emails
- **Offline Mode**: Queue messages for analysis when offline

## References

- [Thunderbird MailExtensions Documentation](https://developer.thunderbird.net/add-ons/mailextensions)
- [Thunderbird WebExtension APIs](https://webextension-api.thunderbird.net/)
- [Claude API Documentation](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [Manifest V3 Migration Guide](https://developer.thunderbird.net/add-ons/mailextensions/supported-manifest-keys)

## Contributing

When contributing to this project:
1. Follow ES6+ JavaScript standards
2. Add JSDoc comments for all functions
3. Test with multiple email scenarios
4. Update documentation for new features
5. Consider API cost implications

## License

[Specify license here]
