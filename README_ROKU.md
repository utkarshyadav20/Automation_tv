# Roku Java Automation Framework

This framework provides an end-to-end solution for automating Roku devices using Java. It includes navigation control, screenshot capture via the Developer Portal, image collaging, and AI-driven visual validation.

## Project Structure

- `src/com/frameworkroku/client/RokuClient.java`: Handles ECP (External Control Protocol) commands (keypresses, launch).
- `src/com/frameworkroku/client/RokuScreenshotUtil.java`: Captures screenshots using `curl` to handle Roku's Digest Authentication.
- `src/com/frameworkroku/utils/ImageCollageUtil.java`: Merges multiple screenshots into a single vertical image for better reporting.
- `src/com/frameworkroku/utils/AIValidator.java`: Sends the collage to OpenAI/GPT-4o to verify the UI state against a prompt.
- `src/com/frameworkroku/tests/RokuSanityTest.java`: An example test demonstrating the full flow.

## Prerequisites

1.  **Roku Developer Mode**: Your Roku must be in Developer Mode. (Home 3x, Up 2x, Right, Left, Right, Left, Right).
2.  **Curl**: Ensure `curl` is installed and available in your system PATH (required for screenshots).
3.  **Java 11+**: The code uses `java.net.http.HttpClient`.

## Setup & Execution

### 1. Secure API Key
The `AIValidator` looks for the environment variable `ROKU_AI_API_KEY`. Set it in your system:
```powershell
# Windows PowerShell
$env:ROKU_AI_API_KEY="your_openai_key_here"
```

### 2. Configuration
Update the following fields in `RokuSanityTest.java`:
- `ROKU_IP`: Your Roku's IP address.
- `DEV_PASS`: Your Roku developer password (set during Dev Mode activation).
- `APP_ID`: The ID of the app you want to test (use `dev` for sideloaded apps).

### 3. How it Works
1.  **Navigation**: The `RokuClient` sends POST requests to the Roku ECP port (8060).
2.  **Capture**: `RokuScreenshotUtil` executes a system `curl` command. It triggers a frame grab on the Roku and then downloads the resulting `.jpg`.
3.  **Collage**: The steps are combined into one long image to give the AI context of the entire "End-to-End" flow navigation.
4.  **Validate**: The AI receives the collage and a text prompt. It analyzes if the app behaves as expected (e.g., "Confirm the Home screen loaded").

## Why use Collaging?
By sending a single collage instead of multiple individual images, you:
- Save on API tokens.
- Provide the AI with temporal context (it can see the progression of steps).
- Get a single "PASS/FAIL" verdict for a multi-step flow.
