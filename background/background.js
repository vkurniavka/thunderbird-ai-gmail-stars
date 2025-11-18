/**
 * AI Gmail Stars - Background Script
 * Main orchestration logic for monitoring and processing new messages
 */

import { analyzeMessage } from './claudeAnalyzer.js';
import { extractMessageContent, shouldProcessMessage } from '../lib/utils.js';

// Track processed messages to avoid duplicates (IMAP edge case handling)
const processedMessages = new Set();

// Configuration defaults
const DEFAULT_CONFIG = {
  confidenceThreshold: 90,
  enableSenderCache: true,
  maxDailyApiCalls: 1000,
  monitoredFolders: ['inbox']
};

let config = { ...DEFAULT_CONFIG };
let dailyApiCallCount = 0;

/**
 * Initialize extension
 */
async function initialize() {
  console.log('[AI Gmail Stars] Extension starting...');

  // Load configuration from storage
  const stored = await messenger.storage.sync.get(Object.keys(DEFAULT_CONFIG));
  config = { ...DEFAULT_CONFIG, ...stored };

  // Reset daily counter at midnight
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const msUntilMidnight = midnight - now;
  setTimeout(() => {
    dailyApiCallCount = 0;
    setInterval(() => { dailyApiCallCount = 0; }, 24 * 60 * 60 * 1000);
  }, msUntilMidnight);

  console.log('[AI Gmail Stars] Extension initialized successfully');
}

/**
 * Process a new message
 * @param {MessageHeader} message - The message to process
 */
async function processMessage(message) {
  try {
    // Skip if already processed (avoid IMAP duplicates)
    if (processedMessages.has(message.id)) {
      console.log(`[AI Gmail Stars] Skipping already processed message: ${message.id}`);
      return;
    }

    // Check daily API limit
    if (dailyApiCallCount >= config.maxDailyApiCalls) {
      console.warn('[AI Gmail Stars] Daily API call limit reached');
      return;
    }

    // Basic pre-filtering
    if (!shouldProcessMessage(message)) {
      console.log(`[AI Gmail Stars] Message filtered out: ${message.subject}`);
      processedMessages.add(message.id);
      return;
    }

    console.log(`[AI Gmail Stars] Processing message: ${message.subject}`);

    // Extract full message content
    const messageContent = await extractMessageContent(message);

    if (!messageContent) {
      console.warn(`[AI Gmail Stars] Could not extract content for message: ${message.id}`);
      processedMessages.add(message.id);
      return;
    }

    // Analyze with Claude AI
    dailyApiCallCount++;
    const analysis = await analyzeMessage(messageContent);

    if (!analysis) {
      console.warn(`[AI Gmail Stars] Analysis failed for message: ${message.id}`);
      processedMessages.add(message.id);
      return;
    }

    console.log(`[AI Gmail Stars] Analysis result - Importance: ${analysis.importance}%, Reason: ${analysis.reasoning}`);

    // Star message if confidence threshold is met
    if (analysis.importance >= config.confidenceThreshold) {
      await messenger.messages.update(message.id, {
        flagged: true
      });
      console.log(`[AI Gmail Stars] ⭐ Starred message: ${message.subject}`);
    } else {
      console.log(`[AI Gmail Stars] Message not starred (${analysis.importance}% < ${config.confidenceThreshold}%)`);
    }

    // Mark as processed
    processedMessages.add(message.id);

    // Clean up old entries if set gets too large (keep last 10000)
    if (processedMessages.size > 10000) {
      const entries = Array.from(processedMessages);
      processedMessages.clear();
      entries.slice(-5000).forEach(id => processedMessages.add(id));
    }

  } catch (error) {
    console.error('[AI Gmail Stars] Error processing message:', error);
    processedMessages.add(message.id); // Mark as processed to avoid retry loops
  }
}

/**
 * Handle new mail received event
 * @param {MailFolder} folder - The folder containing new messages
 * @param {MessageList} messages - List of new messages
 */
async function onNewMailReceived(folder, messages) {
  console.log(`[AI Gmail Stars] New mail received in folder: ${folder.name}, count: ${messages.messages.length}`);

  // Check if this is a monitored folder
  const folderName = folder.name.toLowerCase();
  const shouldMonitor = config.monitoredFolders.some(name =>
    folderName.includes(name.toLowerCase())
  );

  if (!shouldMonitor) {
    console.log(`[AI Gmail Stars] Skipping non-monitored folder: ${folder.name}`);
    return;
  }

  // Process each message
  for (const message of messages.messages) {
    // Process messages sequentially to avoid rate limiting
    await processMessage(message);

    // Small delay between messages to be respectful to API
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

/**
 * Listen for configuration changes
 */
messenger.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync') {
    for (const key of Object.keys(changes)) {
      if (key in config) {
        config[key] = changes[key].newValue;
        console.log(`[AI Gmail Stars] Config updated: ${key} = ${changes[key].newValue}`);
      }
    }
  }
});

// Register event listener for new messages
messenger.messages.onNewMailReceived.addListener(
  onNewMailReceived,
  { monitorAllFolders: true }
);

// Initialize extension
initialize();

console.log('[AI Gmail Stars] Background script loaded');
