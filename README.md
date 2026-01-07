# PRISM - Pull Request Intelligent Safety Monitor

PRISM is a Chrome Extension that extracts GitHub Pull Request diffs and generates structured AI review prompts for comprehensive code safety analysis. The extension works entirely client-side with no backend, external APIs, authentication, or data storage.

## Features

- **Zero External Dependencies**: Works entirely in the browser, no backend required
- **Safe DOM Extraction**: Uses GitHub's standard selectors (`.js-file-content`) to extract PR diffs
- **Structured AI Prompts**: Generates comprehensive review prompts with specific safety criteria
- **Simple UI**: Clean popup interface with one-click generation and copy functionality
- **Privacy-First**: No data collection, no analytics, no external API calls

## Installation

### From Source (Development)

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd PRISM
   ```

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or go to Chrome Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the PRISM directory containing `manifest.json`

5. **Verify Installation**
   - You should see the PRISM extension in your extensions list
   - The extension icon should appear in your Chrome toolbar

### Creating Extension Icons (Optional)

The extension references icon files (`icon16.png`, `icon48.png`, `icon128.png`). You can:
- Create simple icons using any image editor
- Use placeholder images for development
- The extension will work without icons, but Chrome may show warnings

## Usage

1. **Navigate to a GitHub Pull Request**
   - Open any GitHub Pull Request page (e.g., `https://github.com/owner/repo/pull/123`)
   - Ensure the PR diff is visible on the page (not collapsed)

2. **Open PRISM Extension**
   - Click the PRISM icon in your Chrome toolbar
   - The extension popup will open

3. **Generate Review Prompt**
   - Click the "Generate AI Review Prompt" button
   - The extension will extract the visible diff from the page
   - A structured AI review prompt will appear in the textarea

4. **Copy and Use**
   - Click "Copy to Clipboard" to copy the generated prompt
   - Paste it into your preferred AI tool (Copilot, ChatGPT, Rovo, etc.)
   - The AI will analyze the PR according to the structured criteria

## How It Works

### Diff Extraction

PRISM uses safe, standard GitHub DOM selectors to extract PR diff content:
- Primary: `.js-file-content` for file diff containers
- Fallback: `.blob-code`, `.diff-line`, and other GitHub-standard selectors
- Extracts file paths, line numbers, and code changes

### Prompt Generation

The generated prompt instructs AI reviewers to analyze:
- **Functional Changes**: All behavior-altering modifications
- **Risks & Side Effects**: Hidden regressions and unintended consequences
- **Logic Contradictions**: Mismatches between code and intent
- **Merge Risk**: Low/Medium/High categorization
- **Rollback Safety**: Assessment of revert safety
- **Reviewer Questions**: Specific questions for the PR author
- **Merge Recommendation**: Approve/Request Changes/Reject with reasoning

### Safety Constraints

The prompt enforces strict review guidelines:
- No assumption of intent - unclear code is explicitly flagged
- Missing context is called out
- Silent behavior changes are treated as high risk
- Specific line references for all issues

## Security & Compliance

### Permissions

PRISM uses minimal permissions:
- **`activeTab`**: Access to the current GitHub tab only (when extension is active)
- **`scripting`**: Inject content script to extract diff from GitHub page
- **`host_permissions`**: Limited to `https://github.com/*` only

### Privacy

- **No Data Collection**: Extension does not collect, store, or transmit any data
- **No External APIs**: All processing happens locally in your browser
- **No Authentication**: No user accounts or login required
- **No Analytics**: No tracking or telemetry
- **No Storage**: No local storage, cookies, or persistent data

### Compliance

- **GDPR Compliant**: No personal data collection
- **Enterprise Safe**: No external network calls, works offline
- **Audit-Friendly**: Open source code, no hidden functionality

## Troubleshooting

### "Please navigate to a GitHub Pull Request page"
- Ensure you're on a GitHub PR page (URL contains `/pull/`)
- Refresh the page and try again

### "No diff content found"
- Make sure the PR diff is visible on the page (not collapsed)
- Try expanding all file diffs
- Refresh the page and ensure it's fully loaded

### Extension Not Appearing
- Check that Developer Mode is enabled in `chrome://extensions/`
- Verify the extension is enabled (toggle switch is on)
- Try reloading the extension

### Icons Missing
- The extension works without icons, but you can add:
  - `icon16.png` (16x16 pixels)
  - `icon48.png` (48x48 pixels)
  - `icon128.png` (128x128 pixels)
- Place them in the extension root directory

## Project Structure

```
PRISM/
├── manifest.json       # Extension manifest (Manifest v3)
├── popup.html          # Extension popup UI
├── popup.css           # Popup styling
├── popup.js            # Main extension logic
├── README.md           # This file
└── icon*.png           # Extension icons (optional)
```

## Future Enhancements (Not Implemented)

The following features are intentionally excluded to keep the extension simple and secure:
- ❌ Direct AI API integration (use external tools)
- ❌ Auto-commenting on PRs (manual review preferred)
- ❌ Analytics or telemetry (privacy-first)
- ❌ Data persistence (no storage needed)
- ❌ Multi-tab support (single PR at a time)
- ❌ Diff filtering or customization (keeps it simple)

## Development

### Testing

1. Load the extension in developer mode
2. Navigate to a test GitHub PR
3. Open the extension popup
4. Click "Generate AI Review Prompt"
5. Verify the prompt is generated correctly
6. Test copy functionality

### Modifying the Prompt Template

Edit the `generateAIPrompt()` function in `popup.js` to customize the review criteria or output format.

### Modifying Diff Extraction

Edit the `extractDiffFromPage()` function in `popup.js` to adjust how diffs are extracted from GitHub pages.

## License

[Specify your license here]

## Contributing

[Add contribution guidelines if applicable]

---

**PRISM** - Making PR reviews safer, one diff at a time.

