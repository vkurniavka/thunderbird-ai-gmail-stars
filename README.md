# AI Gmail Stars for Thunderbird

Intelligent email prioritization using Claude AI to automatically star important messages in Gmail.

## Overview

AI Gmail Stars is a Thunderbird extension that uses Claude AI to analyze incoming Gmail messages and automatically star the ones that matter. Say goodbye to cluttered inboxes filled with marketing emails, sales pitches, and newsletters - this extension identifies and highlights truly important work-related communications.

## Features

- **Intelligent Analysis**: Uses Claude AI to evaluate sender, subject, and email body
- **Automatic Starring**: Marks important emails (>90% confidence) with a star
- **Smart Filtering**: Excludes marketing, sales, and non-work related emails
- **Real-time Processing**: Analyzes messages as they arrive
- **Configurable Settings**: Adjust confidence threshold and monitoring preferences
- **Privacy-Focused**: Your emails are analyzed securely via Claude API

## How It Works

1. **Monitor**: The extension monitors your Gmail account for new messages
2. **Extract**: Captures sender email, subject line, and message body
3. **Analyze**: Sends content to Claude AI for importance evaluation
4. **Score**: Claude returns a confidence score (0-100) indicating importance
5. **Star**: If confidence > 90%, automatically stars the message

### What Makes an Email "Important"?

The AI identifies emails as important if they contain:
- Actionable work items or requests
- Important business decisions or updates
- Time-sensitive information
- Direct communication from colleagues or clients

The AI filters out:
- Marketing and promotional emails
- Sales outreach and cold emails
- Newsletter subscriptions
- Automated notifications without actionable content

## Installation

### Prerequisites

- Mozilla Thunderbird 128 or later
- Gmail account configured in Thunderbird
- Claude API key from [Anthropic](https://console.anthropic.com/)

### Install from Source

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/thunderbird-ai-gmail-stars.git
   cd thunderbird-ai-gmail-stars
   ```

2. Open Thunderbird

3. Navigate to Add-ons and Themes:
   - Click the menu button (≡)
   - Select "Add-ons and Themes"
   - Or press `Ctrl+Shift+A` (Windows/Linux) or `Cmd+Shift+A` (Mac)

4. Install the extension:
   - Click the gear icon ⚙️
   - Select "Debug Add-ons"
   - Click "Load Temporary Add-on"
   - Navigate to the extension folder and select `manifest.json`

### Install from Release (Coming Soon)

1. Download the latest `.xpi` file from [Releases](https://github.com/yourusername/thunderbird-ai-gmail-stars/releases)
2. Open Thunderbird
3. Go to Add-ons and Themes (`Ctrl+Shift+A`)
4. Click the gear icon and select "Install Add-on From File"
5. Select the downloaded `.xpi` file

## Configuration

### Initial Setup

1. After installation, click the extension icon in Thunderbird's toolbar
2. Enter your Claude API key (get one at [Anthropic Console](https://console.anthropic.com/))
3. Configure your preferences:
   - **Confidence Threshold**: Minimum score to star emails (default: 90)
   - **Monitored Accounts**: Select which Gmail accounts to analyze
   - **Monitored Folders**: Choose which folders to monitor (default: Inbox only)
   - **Sender Cache**: Enable to avoid re-analyzing known senders

### Getting a Claude API Key

1. Visit [Anthropic Console](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and paste it into the extension settings

Note: Claude API usage incurs costs based on token consumption. Monitor your usage in the Anthropic Console.

## Usage

Once configured, the extension works automatically in the background:

1. **New Message Arrives**: Extension detects the new Gmail message
2. **Automatic Analysis**: Message is sent to Claude AI for evaluation
3. **Auto-Star**: Important messages are automatically starred
4. **Manual Review**: Review starred messages in your starred folder

### Manual Controls

- **View Statistics**: Click the extension icon to see analysis stats
- **Adjust Settings**: Access settings from the extension preferences
- **Disable Temporarily**: Toggle the extension on/off from Add-ons manager

## Privacy & Security

- **Your Data**: Email content is sent only to Claude API for analysis
- **API Keys**: Stored securely in Thunderbird's encrypted storage
- **No Tracking**: This extension does not collect or store any analytics
- **Open Source**: Code is publicly available for audit

## Cost Considerations

This extension uses the Claude API, which has associated costs:

- **Typical Cost**: ~$0.001-0.005 per email analyzed
- **Monthly Estimate**: For 100 emails/day: ~$3-15/month
- **Cost Control**: Set daily API call limits in settings

## Troubleshooting

### Messages Not Being Starred

1. Verify Claude API key is correctly configured
2. Check Thunderbird Browser Console for errors (Ctrl+Shift+J)
3. Ensure required permissions are granted
4. Confirm confidence threshold isn't set too high

### Too Many Messages Starred

1. Increase confidence threshold (try 95 instead of 90)
2. Review Claude's analysis reasoning in debug logs
3. Adjust monitored folders to exclude certain types

### Extension Not Working

1. Check Thunderbird version (must be 128+)
2. Verify Gmail account is IMAP (not POP)
3. Review permissions in Add-ons manager
4. Reinstall the extension
5. Check Browser Console for error messages

### High API Costs

1. Enable sender caching to avoid duplicate analysis
2. Reduce number of monitored folders
3. Set a daily API call limit
4. Consider monitoring only work accounts

## Development

### Setup Development Environment

```bash
# Clone the repository
git clone https://github.com/yourusername/thunderbird-ai-gmail-stars.git
cd thunderbird-ai-gmail-stars

# No build step required - pure JavaScript
```

### Project Structure

```
thunderbird-ai-gmail-stars/
├── manifest.json          # Extension configuration
├── background/            # Background scripts
│   ├── background.js      # Main logic
│   └── claudeAnalyzer.js  # Claude API integration
├── config/                # Settings UI
│   ├── options.html
│   └── options.js
├── icons/                 # Extension icons
└── lib/                   # Shared utilities
```

### Testing

1. Load extension in debug mode (see Installation)
2. Monitor Browser Console for logs
3. Test with various email types
4. Verify API calls in Anthropic Console

### Building for Distribution

```bash
# Create XPI package
zip -r ai-gmail-stars.xpi * -x "*.git*" "*.md" "docs/*"
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow ES6+ JavaScript standards
- Add JSDoc comments for all functions
- Test thoroughly with multiple email scenarios
- Update documentation for new features
- Consider API cost implications

## Roadmap

- [ ] Manifest V3 implementation
- [ ] Initial release with basic functionality
- [ ] Sender caching system
- [ ] User feedback loop (learn from un-starring)
- [ ] Custom labeling beyond stars
- [ ] Batch processing for existing emails
- [ ] Analytics dashboard
- [ ] Multi-provider support (Outlook, etc.)

## FAQ

**Q: Does this work with Outlook or other email providers?**
A: Currently only Gmail is supported. Other providers may be added in future versions.

**Q: Is my email data stored anywhere?**
A: No. Email content is sent to Claude API for analysis but not stored by this extension or Anthropic.

**Q: Can I customize what makes an email "important"?**
A: Currently the criteria are AI-determined. Custom rules are planned for a future release.

**Q: What happens if I'm offline?**
A: Messages will be queued and analyzed when connection is restored (planned feature).

**Q: Can I batch-process existing emails?**
A: Not yet, but this feature is planned for a future release.

## Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/thunderbird-ai-gmail-stars/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/thunderbird-ai-gmail-stars/discussions)
- **Email**: [Your support email]

## License

[Specify license - e.g., MIT, GPL-3.0, Apache-2.0]

## Acknowledgments

- Built with [Thunderbird MailExtensions API](https://developer.thunderbird.net/)
- Powered by [Claude AI](https://www.anthropic.com/claude)
- Inspired by the need for better email prioritization

## Disclaimer

This extension is not affiliated with or endorsed by Mozilla Thunderbird or Anthropic. Use at your own discretion. API costs are the responsibility of the user.

---

Made with ❤️ for better email management
