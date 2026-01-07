// PRISM - Pull Request Intelligent Safety Monitor
// Extracts PR diff from GitHub and generates structured AI review prompts

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const promptOutput = document.getElementById('promptOutput');
  const copyBtn = document.getElementById('copyBtn');
  const status = document.getElementById('status');

  // Show status message
  function showStatus(message, type = 'info') {
    status.textContent = message;
    status.className = `status ${type}`;
    status.classList.remove('hidden');
  }

  // Hide status message
  function hideStatus() {
    status.classList.add('hidden');
  }

  // Extract PR diff from GitHub page DOM
  async function extractPRDiff() {
    try {
      // Get the current active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      // Check if we're on a GitHub PR page
      if (!tab.url || !tab.url.includes('github.com') || !tab.url.includes('/pull/')) {
        throw new Error('Please navigate to a GitHub Pull Request page');
      }

      // Execute script to extract diff from the page
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: extractDiffFromPage
      });

      if (!results || !results[0] || !results[0].result) {
        throw new Error('Failed to extract diff from page');
      }

      const diffData = results[0].result;

      if (!diffData.diff || diffData.diff.trim().length === 0) {
        throw new Error('No diff content found. Make sure the PR diff is visible on the page.');
      }

      return diffData;
    } catch (error) {
      throw error;
    }
  }

  // Function injected into GitHub page to extract diff
  function extractDiffFromPage() {
    const diffData = {
      title: '',
      diff: '',
      files: []
    };

    // Extract PR title
    const titleElement = document.querySelector('h1.gh-header-title .js-issue-title');
    if (titleElement) {
      diffData.title = titleElement.textContent.trim();
    }

    // Extract diff content from file containers
    // GitHub uses .js-file-content for file diff containers
    const fileContainers = document.querySelectorAll('.js-file-content, .file-header, [data-path]');
    
    if (fileContainers.length === 0) {
      // Fallback: try to find any diff-like content
      const diffElements = document.querySelectorAll('.diff-table, .blob-wrapper, .file-diff');
      if (diffElements.length === 0) {
        return diffData;
      }
    }

    // Extract content from each file
    const processedFiles = new Set();
    
    fileContainers.forEach(container => {
      // Get file path if available
      const filePath = container.getAttribute('data-path') || 
                      container.querySelector('[data-path]')?.getAttribute('data-path') ||
                      container.querySelector('.file-header')?.getAttribute('data-path') ||
                      '';
      
      if (filePath && processedFiles.has(filePath)) {
        return; // Skip duplicates
      }

      // Extract diff lines
      const diffLines = container.querySelectorAll('.blob-code, .blob-num, .diff-line');
      const codeBlocks = container.querySelectorAll('pre, code');
      
      let fileContent = '';
      
      // Try to get structured diff content
      if (diffLines.length > 0) {
        diffLines.forEach(line => {
          const text = line.textContent || '';
          if (text.trim()) {
            fileContent += text + '\n';
          }
        });
      } else if (codeBlocks.length > 0) {
        // Fallback to code blocks
        codeBlocks.forEach(block => {
          const text = block.textContent || '';
          if (text.trim()) {
            fileContent += text + '\n';
          }
        });
      } else {
        // Last resort: get all text content
        fileContent = container.textContent || '';
      }

      if (fileContent.trim()) {
        if (filePath) {
          processedFiles.add(filePath);
          diffData.files.push({
            path: filePath,
            content: fileContent.trim()
          });
        } else {
          diffData.diff += fileContent + '\n\n';
        }
      }
    });

    // Combine file contents if we have structured file data
    if (diffData.files.length > 0) {
      diffData.diff = diffData.files.map(file => 
        `=== ${file.path} ===\n${file.content}`
      ).join('\n\n');
    }

    // If we still don't have diff, try to get from common GitHub diff selectors
    if (!diffData.diff || diffData.diff.trim().length === 0) {
      const fallbackSelectors = [
        '.js-diff-progressive-container',
        '.diff-view',
        '.repository-content .Box',
        '[data-testid="diff"]'
      ];

      for (const selector of fallbackSelectors) {
        const element = document.querySelector(selector);
        if (element) {
          diffData.diff = element.textContent || '';
          if (diffData.diff.trim().length > 0) {
            break;
          }
        }
      }
    }

    return diffData;
  }

  // Generate structured AI review prompt
  function generateAIPrompt(diffData) {
    const prTitle = diffData.title || 'Untitled Pull Request';
    
    const prompt = `# Pull Request AI Review Request

## Instructions for AI Reviewer

Please analyze the following GitHub Pull Request diff and provide a comprehensive safety review. Follow these guidelines:

### Review Criteria:
1. **Functional Behavior Changes**: Identify all changes that alter how the code behaves, including:
   - Logic modifications
   - Control flow changes
   - Data transformations
   - API contract changes
   - Configuration changes

2. **Hidden Side Effects & Regressions**: Look for:
   - Unintended consequences of changes
   - Breaking changes that aren't obvious
   - Performance implications
   - Security vulnerabilities
   - Resource leaks or memory issues
   - Race conditions or concurrency problems

3. **Contradictions Between Logic and Intent**: Identify:
   - Code that doesn't match the PR description or commit messages
   - Inconsistent patterns or styles
   - Logic that seems to contradict stated goals
   - Missing error handling or edge cases

4. **Merge Risk Assessment**: Categorize as:
   - **Low Risk**: Safe changes with minimal impact (e.g., documentation, formatting, simple bug fixes)
   - **Medium Risk**: Changes with moderate impact requiring testing (e.g., feature additions, refactoring)
   - **High Risk**: Changes with significant impact or potential for issues (e.g., core logic changes, infrastructure changes, breaking changes)

5. **Rollback Safety**: Evaluate:
   - How easy it would be to revert this change
   - Whether rollback would cause data inconsistencies
   - Dependencies on this change
   - Backward compatibility

6. **Reviewer Questions**: Generate specific questions that should be asked:
   - About unclear logic or intent
   - About missing tests or documentation
   - About edge cases or error handling
   - About performance or scalability concerns

7. **Merge Recommendation**: Provide a clear recommendation:
   - **Approve**: Safe to merge
   - **Request Changes**: Needs modifications before merge
   - **Reject**: Should not be merged in current state

### Important Constraints:
- **Do NOT assume intent**: If something is unclear, explicitly call it out
- **Explicitly call out missing context**: Note any information that would help with review (tests, documentation, related PRs)
- **Treat silent behavior changes as HIGH RISK**: Any change that could alter behavior without obvious signs is high risk
- **Be specific**: Point to exact lines, functions, or patterns when identifying issues

---

## Pull Request Information

**Title**: ${prTitle}

---

## Review Output Format

Please provide your review in the following structure:

### Summary
[Brief overview of the changes and overall assessment]

### Functional Changes
[List all functional behavior changes identified]

### Risks & Side Effects
[Detail any risks, side effects, or potential regressions]

### Merge Risk Level
[Low / Medium / High - with justification]

### Rollback Safety
[Assessment of how safe it would be to rollback this change]

### Reviewer Questions
[Specific questions that should be asked to the PR author]

### Merge Recommendation
[Approve / Request Changes / Reject - with clear reasoning]

---

## Pull Request Diff

\`\`\`
${diffData.diff}
\`\`\`

---

**End of Review Request**`;

    return prompt;
  }

  // Copy to clipboard
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showStatus('Copied to clipboard!', 'success');
      copyBtn.textContent = 'Copied!';
      copyBtn.classList.add('copied');
      
      setTimeout(() => {
        copyBtn.textContent = 'Copy to Clipboard';
        copyBtn.classList.remove('copied');
        hideStatus();
      }, 2000);
    } catch (error) {
      showStatus('Failed to copy to clipboard', 'error');
      console.error('Copy error:', error);
    }
  }

  // Main generate button handler
  generateBtn.addEventListener('click', async () => {
    generateBtn.disabled = true;
    promptOutput.value = '';
    copyBtn.classList.add('hidden');
    showStatus('Extracting PR diff...', 'info');

    try {
      const diffData = await extractPRDiff();
      
      showStatus('Generating AI review prompt...', 'info');
      
      const prompt = generateAIPrompt(diffData);
      promptOutput.value = prompt;
      
      copyBtn.classList.remove('hidden');
      showStatus('Prompt generated successfully!', 'success');
      
      setTimeout(() => {
        hideStatus();
      }, 3000);
    } catch (error) {
      showStatus(error.message || 'Failed to generate prompt. Make sure you are on a GitHub Pull Request page with visible diff content.', 'error');
      promptOutput.value = '';
      console.error('Error:', error);
    } finally {
      generateBtn.disabled = false;
    }
  });

  // Copy button handler
  copyBtn.addEventListener('click', () => {
    const text = promptOutput.value;
    if (text) {
      copyToClipboard(text);
    }
  });
});

