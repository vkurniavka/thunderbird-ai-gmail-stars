/**
 * AI Gmail Stars - Utility Functions
 * Shared helper functions for message processing
 */

/**
 * Extract plain text from HTML content
 * @param {string} html - HTML content
 * @returns {string} Plain text content
 */
function htmlToPlainText(html) {
  if (!html) return '';

  // Remove script and style tags
  let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // Replace common HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');

  // Replace line breaks with spaces
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/p>/gi, '\n\n');
  text = text.replace(/<\/div>/gi, '\n');

  // Remove all remaining HTML tags
  text = text.replace(/<[^>]+>/g, '');

  // Decode remaining HTML entities
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  text = textarea.value;

  // Clean up whitespace
  text = text.replace(/\n\s*\n\s*\n/g, '\n\n'); // Multiple newlines to double
  text = text.replace(/[ \t]+/g, ' '); // Multiple spaces to single
  text = text.trim();

  return text;
}

/**
 * Extract sender email address from various formats
 * @param {string} authorHeader - The author/from header
 * @returns {string} Email address
 */
function extractSenderEmail(authorHeader) {
  if (!authorHeader) return 'unknown@unknown.com';

  // Match email in angle brackets: "Name <email@example.com>"
  const bracketMatch = authorHeader.match(/<([^>]+)>/);
  if (bracketMatch) {
    return bracketMatch[1].toLowerCase().trim();
  }

  // Match plain email: "email@example.com"
  const emailMatch = authorHeader.match(/([a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) {
    return emailMatch[1].toLowerCase().trim();
  }

  return authorHeader.toLowerCase().trim();
}

/**
 * Extract message content from a MessageHeader
 * @param {MessageHeader} message - The message to extract content from
 * @returns {Promise<Object|null>} Object with sender, subject, and body, or null on error
 */
export async function extractMessageContent(message) {
  try {
    // Get full message details
    const fullMessage = await messenger.messages.getFull(message.id);

    if (!fullMessage) {
      console.error('[Utils] Could not retrieve full message');
      return null;
    }

    // Extract sender
    const sender = extractSenderEmail(message.author || '');

    // Extract subject
    const subject = message.subject || '(no subject)';

    // Extract body (handle both plain text and HTML)
    let body = '';

    if (fullMessage.parts) {
      // Multi-part message
      body = extractBodyFromParts(fullMessage.parts);
    } else if (fullMessage.body) {
      // Simple message
      body = fullMessage.body;
    }

    // If body is HTML, convert to plain text
    if (body.includes('<html') || body.includes('<body')) {
      body = htmlToPlainText(body);
    }

    // Limit body size for API efficiency
    if (body.length > 5000) {
      body = body.substring(0, 5000) + '...';
    }

    return {
      sender,
      subject,
      body: body || '(empty message)'
    };

  } catch (error) {
    console.error('[Utils] Error extracting message content:', error);
    return null;
  }
}

/**
 * Recursively extract body text from message parts
 * @param {Array} parts - Message parts
 * @returns {string} Extracted body text
 */
function extractBodyFromParts(parts) {
  let plainText = '';
  let htmlText = '';

  for (const part of parts) {
    if (part.parts) {
      // Nested parts, recurse
      const nested = extractBodyFromParts(part.parts);
      if (nested) {
        plainText += nested + '\n';
      }
    } else if (part.contentType) {
      if (part.contentType.includes('text/plain') && part.body) {
        plainText += part.body + '\n';
      } else if (part.contentType.includes('text/html') && part.body) {
        htmlText += part.body;
      }
    }
  }

  // Prefer plain text, fall back to HTML
  if (plainText.trim()) {
    return plainText.trim();
  } else if (htmlText.trim()) {
    return htmlToPlainText(htmlText);
  }

  return '';
}

/**
 * Basic pre-filtering to skip obvious non-important messages
 * @param {MessageHeader} message - The message to check
 * @returns {boolean} True if message should be processed
 */
export function shouldProcessMessage(message) {
  // Skip if already flagged
  if (message.flagged) {
    return false;
  }

  const subject = (message.subject || '').toLowerCase();
  const author = (message.author || '').toLowerCase();

  // Skip common automated/marketing patterns
  const skipPatterns = [
    'unsubscribe',
    'do-not-reply',
    'no-reply',
    'noreply',
    'mailer-daemon',
    'postmaster'
  ];

  for (const pattern of skipPatterns) {
    if (author.includes(pattern)) {
      console.log(`[Utils] Skipping automated sender: ${author}`);
      return false;
    }
  }

  // Subject line quick filters (optional - can be disabled)
  const obviousMarketingPatterns = [
    'limited time offer',
    'act now',
    'click here',
    'congratulations!',
    'you\'ve won',
    'claim your prize'
  ];

  for (const pattern of obviousMarketingPatterns) {
    if (subject.includes(pattern)) {
      console.log(`[Utils] Skipping obvious marketing: ${subject}`);
      return false;
    }
  }

  return true;
}

/**
 * Validate email address format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}
