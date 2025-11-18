/**
 * AI Gmail Stars - Options Page Script
 * Handles settings UI and configuration storage
 */

// Default configuration
const DEFAULT_CONFIG = {
  claudeApiKey: '',
  confidenceThreshold: 90,
  enableSenderCache: true,
  maxDailyApiCalls: 1000,
  monitoredFolders: 'inbox'
};

// UI Elements
let elements = {};

/**
 * Initialize the options page
 */
async function init() {
  // Get all UI elements
  elements = {
    claudeApiKey: document.getElementById('claudeApiKey'),
    confidenceThreshold: document.getElementById('confidenceThreshold'),
    thresholdValue: document.getElementById('thresholdValue'),
    enableSenderCache: document.getElementById('enableSenderCache'),
    maxDailyApiCalls: document.getElementById('maxDailyApiCalls'),
    monitoredFolders: document.getElementById('monitoredFolders'),
    saveButton: document.getElementById('saveButton'),
    resetButton: document.getElementById('resetButton'),
    toggleApiKey: document.getElementById('toggleApiKey'),
    statusMessage: document.getElementById('statusMessage'),
    messagesAnalyzed: document.getElementById('messagesAnalyzed'),
    messagesStarred: document.getElementById('messagesStarred'),
    apiCallsRemaining: document.getElementById('apiCallsRemaining')
  };

  // Load saved settings
  await loadSettings();

  // Setup event listeners
  setupEventListeners();

  // Load statistics
  await loadStatistics();
}

/**
 * Load saved settings from storage
 */
async function loadSettings() {
  try {
    const config = await messenger.storage.sync.get(Object.keys(DEFAULT_CONFIG));

    // Apply loaded values or defaults
    elements.claudeApiKey.value = config.claudeApiKey || DEFAULT_CONFIG.claudeApiKey;
    elements.confidenceThreshold.value = config.confidenceThreshold || DEFAULT_CONFIG.confidenceThreshold;
    elements.thresholdValue.textContent = elements.confidenceThreshold.value;
    elements.enableSenderCache.checked = config.enableSenderCache !== false;
    elements.maxDailyApiCalls.value = config.maxDailyApiCalls || DEFAULT_CONFIG.maxDailyApiCalls;

    // Handle monitoredFolders (can be array or string)
    let folders = config.monitoredFolders || DEFAULT_CONFIG.monitoredFolders;
    if (Array.isArray(folders)) {
      folders = folders.join(', ');
    }
    elements.monitoredFolders.value = folders;

  } catch (error) {
    console.error('Error loading settings:', error);
    showMessage('Error loading settings', 'error');
  }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
  try {
    // Parse monitored folders
    const foldersInput = elements.monitoredFolders.value.trim();
    const folders = foldersInput
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    // Validate API key
    const apiKey = elements.claudeApiKey.value.trim();
    if (!apiKey) {
      showMessage('Please enter your Claude API key', 'error');
      elements.claudeApiKey.focus();
      return;
    }

    if (!apiKey.startsWith('sk-ant-')) {
      showMessage('Invalid API key format. Claude API keys start with "sk-ant-"', 'error');
      elements.claudeApiKey.focus();
      return;
    }

    // Prepare config object
    const config = {
      claudeApiKey: apiKey,
      confidenceThreshold: parseInt(elements.confidenceThreshold.value, 10),
      enableSenderCache: elements.enableSenderCache.checked,
      maxDailyApiCalls: parseInt(elements.maxDailyApiCalls.value, 10),
      monitoredFolders: folders.length > 0 ? folders : ['inbox']
    };

    // Save to storage
    await messenger.storage.sync.set(config);

    showMessage('Settings saved successfully!', 'success');

    // Reload statistics after save
    setTimeout(loadStatistics, 500);

  } catch (error) {
    console.error('Error saving settings:', error);
    showMessage('Error saving settings: ' + error.message, 'error');
  }
}

/**
 * Reset settings to defaults
 */
async function resetSettings() {
  if (!confirm('Are you sure you want to reset all settings to defaults? Your API key will be removed.')) {
    return;
  }

  try {
    // Clear all settings
    await messenger.storage.sync.clear();

    // Reload the page to show defaults
    await loadSettings();

    showMessage('Settings reset to defaults', 'info');

  } catch (error) {
    console.error('Error resetting settings:', error);
    showMessage('Error resetting settings: ' + error.message, 'error');
  }
}

/**
 * Toggle API key visibility
 */
function toggleApiKeyVisibility() {
  if (elements.claudeApiKey.type === 'password') {
    elements.claudeApiKey.type = 'text';
    elements.toggleApiKey.textContent = 'Hide API Key';
  } else {
    elements.claudeApiKey.type = 'password';
    elements.toggleApiKey.textContent = 'Show API Key';
  }
}

/**
 * Load and display statistics
 */
async function loadStatistics() {
  try {
    const stats = await messenger.storage.local.get([
      'dailyAnalyzedCount',
      'dailyStarredCount',
      'lastResetDate'
    ]);

    const config = await messenger.storage.sync.get('maxDailyApiCalls');
    const maxCalls = config.maxDailyApiCalls || DEFAULT_CONFIG.maxDailyApiCalls;

    // Check if we need to reset daily counters
    const today = new Date().toDateString();
    const lastReset = stats.lastResetDate || '';

    let analyzedCount = 0;
    let starredCount = 0;

    if (lastReset === today) {
      analyzedCount = stats.dailyAnalyzedCount || 0;
      starredCount = stats.dailyStarredCount || 0;
    } else {
      // Reset counters for new day
      await messenger.storage.local.set({
        dailyAnalyzedCount: 0,
        dailyStarredCount: 0,
        lastResetDate: today
      });
    }

    // Update UI
    elements.messagesAnalyzed.textContent = analyzedCount;
    elements.messagesStarred.textContent = starredCount;
    elements.apiCallsRemaining.textContent = Math.max(0, maxCalls - analyzedCount);

  } catch (error) {
    console.error('Error loading statistics:', error);
    elements.messagesAnalyzed.textContent = 'Error';
    elements.messagesStarred.textContent = 'Error';
    elements.apiCallsRemaining.textContent = 'Error';
  }
}

/**
 * Show status message
 * @param {string} message - Message to display
 * @param {string} type - Message type (success, error, info)
 */
function showMessage(message, type = 'info') {
  elements.statusMessage.textContent = message;
  elements.statusMessage.className = 'alert alert-' + type;

  // Auto-hide after 5 seconds
  setTimeout(() => {
    elements.statusMessage.classList.add('hidden');
  }, 5000);
}

/**
 * Update threshold value display
 */
function updateThresholdDisplay() {
  elements.thresholdValue.textContent = elements.confidenceThreshold.value;
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Save button
  elements.saveButton.addEventListener('click', saveSettings);

  // Reset button
  elements.resetButton.addEventListener('click', resetSettings);

  // Toggle API key visibility
  elements.toggleApiKey.addEventListener('click', toggleApiKeyVisibility);

  // Update threshold display on change
  elements.confidenceThreshold.addEventListener('input', updateThresholdDisplay);

  // Save on Enter key in text fields
  [elements.claudeApiKey, elements.maxDailyApiCalls, elements.monitoredFolders].forEach(element => {
    element.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        saveSettings();
      }
    });
  });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
