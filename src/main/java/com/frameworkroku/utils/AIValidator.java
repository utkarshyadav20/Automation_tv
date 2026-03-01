package com.frameworkroku.utils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Validates screenshots using AI (OpenAI GPT-4o or Vision-capable models).
 */
public class AIValidator {

    private static String getApiKey() {
        String key = System.getenv("ROKU_AI_API_KEY");
        if (key != null && !key.isEmpty())
            return key;

        try {
            java.io.File envFile = new java.io.File(".env");
            if (envFile.exists()) {
                java.util.List<String> lines = Files.readAllLines(envFile.toPath());
                for (String line : lines) {
                    if (line.startsWith("ROKU_AI_API_KEY=")) {
                        return line.split("=", 2)[1].trim();
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private static final String API_KEY = getApiKey();
    private static final String API_URL = "https://api.openai.com/v1/chat/completions";

    public static AIResult validateImage(String imagePath, String expectedDescription) {
        if (API_KEY == null || API_KEY.isEmpty()) {
            return new AIResult(false, "API Key not found in Environment or .env");
        }

        try {
            String base64Image = Base64.getEncoder().encodeToString(Files.readAllBytes(Path.of(imagePath)));

            String jsonPayload = "{" +
                    "\"model\": \"gpt-4o-mini\"," +
                    "\"messages\": [" +
                    "  {" +
                    "    \"role\": \"user\"," +
                    "    \"content\": [" +
                    "      {\"type\": \"text\", \"text\": \"Task: " + escapeJson(expectedDescription) +
                    " \\nAnswer ONLY 'PASS' if navigation successful, or 'FAIL: [short reason]' if frozen, failed, or steps are same.\"},"
                    +
                    "      {\"type\": \"image_url\", \"image_url\": {\"url\": \"data:image/jpeg;base64," + base64Image
                    + "\"}}" +
                    "    ]" +
                    "  }" +
                    "]," +
                    "\"max_tokens\": 100" +
                    "}";

            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(20))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(API_URL))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + API_KEY)
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            System.out.println("🤖 Querying Agent for UI Validation...");
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                String body = response.body();

                // Robust extraction using Regex for the content field
                Pattern pattern = Pattern.compile("\"content\":\\s*\"(.*?)\"", Pattern.DOTALL);
                Matcher matcher = pattern.matcher(body);

                String resultText = "NO_RESPONSE";
                if (matcher.find()) {
                    resultText = matcher.group(1).replace("\\n", "\n").replace("\\\"", "\"");
                }

                System.out.println("🤖 Agent Verdict: " + resultText);

                boolean passed = resultText.trim().startsWith("PASS");
                return new AIResult(passed, resultText);
            } else {
                System.err.println("❌ API Error: " + response.body());
                return new AIResult(false, "HTTP " + response.statusCode());
            }

        } catch (Exception e) {
            return new AIResult(false, e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    private static String escapeJson(String text) {
        if (text == null)
            return "";
        return text.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
    }
}
