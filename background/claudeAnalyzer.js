/**
 * AI Gmail Stars - Claude API Integration
 * Handles communication with Claude API for message analysis
 */

const CLAUDE_API_ENDPOINT = 'https://api.anthropic.com/v1/messages';
const CLAUDE_MODEL = 'claude-3-5-sonnet-20241022';
const CLAUDE_API_VERSION = '2023-06-01';

// Sender cache to avoid re-analyzing known senders
const senderCache = new Map();

/**
 * Get Claude API key from storage
 * @returns {Promise<string|null>} API key or null if not configured
 */
async function getApiKey() {
  const result = await messenger.storage.sync.get('claudeApiKey');
  return result.claudeApiKey || null;
}

/**
 * Build the analysis prompt for Claude
 * @param {Object} messageContent - The extracted message content
 * @returns {string} The formatted prompt
 */
function buildPrompt(messageContent) {
  return `You are an email importance classifier. Analyze the following email and determine if it's important work-related communication.

Sender: ${messageContent.sender}
Subject: ${messageContent.subject}
Body: ${messageContent.body.substring(0, 2000)} ${messageContent.body.length > 2000 ? '...' : ''}

Respond with ONLY a JSON object in this format:
{
  "importance": <0-100>,
  "reasoning": "<brief explanation>"
}

Mark as important (>90) if it contains:
- Actionable work items or direct requests
- Important business decisions or updates
- Time-sensitive information requiring attention
- Direct communication from colleagues or clients

Mark as unimportant (<90) if it's:
- Marketing or promotional emails
- Sales outreach or cold emails
- Newsletter subscriptions
- Automated notifications without actionable content
- General announcements without specific actions`;
}

/**
 * Call Claude API to analyze message
 * @param {Object} messageContent - The message content to analyze
 * @returns {Promise<Object|null>} Analysis result with importance score and reasoning
 */
async function callClaudeApi(messageContent) {
  const apiKey = await getApiKey();

  if (!apiKey) {
    console.error('[Claude Analyzer] API key not configured');
    return null;
  }

  const prompt = buildPrompt(messageContent);

  try {
    const response = await fetch(CLAUDE_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': CLAUDE_API_VERSION
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Claude Analyzer] API request failed:', response.status, errorText);
      return null;
    }

    const data = await response.json();

    if (!data.content || !data.content[0] || !data.content[0].text) {
      console.error('[Claude Analyzer] Unexpected API response format:', data);
      return null;
    }

    // Parse the JSON response from Claude
    const responseText = data.content[0].text.trim();

    // Extract JSON from response (Claude sometimes adds markdown formatting)
    let jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('[Claude Analyzer] Could not extract JSON from response:', responseText);
      return null;
    }

    const analysis = JSON.parse(jsonMatch[0]);

    // Validate response format
    if (typeof analysis.importance !== 'number' || !analysis.reasoning) {
      console.error('[Claude Analyzer] Invalid analysis format:', analysis);
      return null;
    }

    return analysis;

  } catch (error) {
    console.error('[Claude Analyzer] Error calling Claude API:', error);
    return null;
  }
}

/**
 * Check sender cache for known sender analysis
 * @param {string} sender - Sender email address
 * @returns {Object|null} Cached analysis or null
 */
function getCachedSenderAnalysis(sender) {
  const cached = senderCache.get(sender);

  if (cached && Date.now() - cached.timestamp < 7 * 24 * 60 * 60 * 1000) { // 7 days
    return cached.analysis;
  }

  return null;
}

/**
 * Cache sender analysis
 * @param {string} sender - Sender email address
 * @param {Object} analysis - Analysis result
 */
function cacheSenderAnalysis(sender, analysis) {
  senderCache.set(sender, {
    analysis,
    timestamp: Date.now()
  });

  // Limit cache size
  if (senderCache.size > 1000) {
    const firstKey = senderCache.keys().next().value;
    senderCache.delete(firstKey);
  }
}

/**
 * Analyze a message for importance
 * @param {Object} messageContent - The message content to analyze
 * @returns {Promise<Object|null>} Analysis with importance score and reasoning
 */
export async function analyzeMessage(messageContent) {
  try {
    // Check if sender caching is enabled
    const config = await messenger.storage.sync.get('enableSenderCache');
    const enableCache = config.enableSenderCache !== false;

    // Check cache first if enabled
    if (enableCache) {
      const cached = getCachedSenderAnalysis(messageContent.sender);
      if (cached) {
        console.log(`[Claude Analyzer] Using cached analysis for sender: ${messageContent.sender}`);
        return cached;
      }
    }

    // Call Claude API
    console.log('[Claude Analyzer] Analyzing message with Claude AI...');
    const analysis = await callClaudeApi(messageContent);

    if (analysis && enableCache) {
      // Only cache if the sender pattern seems consistent
      // (e.g., high or low importance, not borderline)
      if (analysis.importance > 85 || analysis.importance < 50) {
        cacheSenderAnalysis(messageContent.sender, analysis);
      }
    }

    return analysis;

  } catch (error) {
    console.error('[Claude Analyzer] Error analyzing message:', error);
    return null;
  }
}
