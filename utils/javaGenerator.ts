import { PageFlow, ActionType, StepSubtype, LocatorSubtype } from '../types';

const parseStepTimes = (raw: string): string => {
  const match = `${raw || ''}`.match(/\d+/);
  return match ? match[0] : '1';
};

const mapRokuKey = (subtype: string): string => {
  switch (subtype) {
    case StepSubtype.UP:
      return 'Up';
    case StepSubtype.DOWN:
      return 'Down';
    case StepSubtype.LEFT:
      return 'Left';
    case StepSubtype.RIGHT:
      return 'Right';
    case StepSubtype.CENTER:
      return 'Select';
    case StepSubtype.BACK:
      return 'Back';
    default:
      return 'Select';
  }
};

export const generateJavaCode = (page: PageFlow): string => {
  const methodName = page.name.toLowerCase().replace(/\s+/g, '') || 'fullAppFlow';

  let code = `public static void ${methodName}(RokuClient roku, Map<String, String> validationPrompts) throws Exception {\n`;
  code += `    step("Validate ${page.name} Screen");\n`;
  code += `    List<Path> stepShots = new ArrayList<>();\n\n`;

  page.steps.forEach((step) => {
    switch (step.type) {
      case ActionType.LOCATOR:
        if (step.subtype === LocatorSubtype.ID) {
          code += `    // Roku-specific wait marker for element id: ${step.value}\n`;
        } else if (step.subtype === LocatorSubtype.XPATH) {
          code += `    // Roku-specific wait marker for xpath: ${step.value}\n`;
        } else {
          code += `    // Roku-specific wait marker for ui text/selector: ${step.value}\n`;
        }
        code += `    Thread.sleep(700);\n`;
        break;

      case ActionType.WAIT: {
        const unit = step.actionValue === 'ms' ? '' : ' * 1000';
        code += `    Thread.sleep(${step.value || '1'}${unit});\n`;
        break;
      }

      case ActionType.CAPTURE:
        code += `    stepShots.add(captureAndValidate(roku, "${step.value}", validationPrompts.getOrDefault("${step.value}", "Validate ${step.value}")));\n`;
        break;

      case ActionType.STEP: {
        const times = parseStepTimes(step.actionValue);
        code += `    dpad(roku, "${mapRokuKey(step.subtype)}", ${times});\n`;
        break;
      }
    }
  });

  code += `\n    createCollage(stepShots, "${methodName}_collage");\n`;
  code += `    step("✅ ${page.name} Flow Completed");\n`;
  code += `}`;

  return code;
};

export const generateFullFile = (pages: PageFlow[]): string => {
  const className = 'AutomationFlows';
  let content = `package com.frameworkroku.flows;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;

public class ${className} {

    public static class RokuClient {
        private final String baseUrl;

        public RokuClient(String ip) {
            this.baseUrl = "http://" + ip + ":8060";
        }

        public void press(String key, int times) {
            for (int i = 0; i < times; i++) {
                post("/keypress/" + encode(key));
                sleep(300);
            }
        }

        public void launch(String appId) {
            post("/launch/" + encode(appId));
        }

        public byte[] screenshot() {
            return getBytes("/query/screenshot");
        }

        private void post(String path) {
            HttpURLConnection con = null;
            try {
                URL url = new URL(baseUrl + path);
                con = (HttpURLConnection) url.openConnection();
                con.setRequestMethod("POST");
                con.setConnectTimeout(5000);
                con.setReadTimeout(5000);
                int code = con.getResponseCode();
                if (code < 200 || code >= 300) {
                    throw new RuntimeException("Roku POST failed " + path + " -> HTTP " + code);
                }
            } catch (IOException e) {
                throw new RuntimeException("Roku POST failed: " + path, e);
            } finally {
                if (con != null) con.disconnect();
            }
        }

        private byte[] getBytes(String path) {
            HttpURLConnection con = null;
            try {
                URL url = new URL(baseUrl + path);
                con = (HttpURLConnection) url.openConnection();
                con.setRequestMethod("GET");
                con.setConnectTimeout(5000);
                con.setReadTimeout(8000);
                int code = con.getResponseCode();
                if (code < 200 || code >= 300) {
                    throw new RuntimeException("Roku GET failed " + path + " -> HTTP " + code);
                }
                return con.getInputStream().readAllBytes();
            } catch (IOException e) {
                throw new RuntimeException("Roku GET failed: " + path, e);
            } finally {
                if (con != null) con.disconnect();
            }
        }

        private String encode(String value) {
            return URLEncoder.encode(value, StandardCharsets.UTF_8);
        }

        private void sleep(long millis) {
            try {
                Thread.sleep(millis);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new RuntimeException("Interrupted while sending Roku key presses", e);
            }
        }
    }

    private static final HttpClient HTTP = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(10))
        .build();

    private static void step(String message) {
        System.out.println(message);
    }

    private static void dpad(RokuClient roku, String key, int times) {
        roku.press(key, times);
    }

    private static Path captureAndValidate(RokuClient roku, String stepName, String prompt) throws Exception {
        Path dir = Path.of("screenshots");
        Files.createDirectories(dir);

        byte[] imageBytes = roku.screenshot();
        String safe = stepName.replaceAll("[^a-zA-Z0-9-_]", "_");
        Path imagePath = dir.resolve(System.currentTimeMillis() + "_" + safe + ".png");
        Files.write(imagePath, imageBytes);

        boolean valid = validateWithVisionApi(imagePath, prompt);
        if (!valid) {
            throw new AssertionError("Validation failed for step: " + stepName + " using prompt: " + prompt);
        }

        return imagePath;
    }

    private static boolean validateWithVisionApi(Path imagePath, String prompt) throws Exception {
        String apiKey = resolveApiKey();

        String imageBase64 = Base64.getEncoder().encodeToString(Files.readAllBytes(imagePath));
        String payload = "{" +
            "\\\"model\\\":\\\"gpt-4.1-mini\\\"," +
            "\\\"input\\\":[{" +
            "\\\"role\\\":\\\"user\\\"," +
            "\\\"content\\\":[{" +
            "\\\"type\\\":\\\"input_text\\\",\\\"text\\\":\\\"" + escapeJson(prompt) + "\\\"},{" +
            "\\\"type\\\":\\\"input_image\\\",\\\"image_url\\\":\\\"data:image/png;base64," + imageBase64 + "\\\"}]}]," +
            "\\\"max_output_tokens\\\":40" +
            "}";

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("https://api.openai.com/v1/responses"))
            .timeout(Duration.ofSeconds(30))
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(payload))
            .build();

        HttpResponse<String> response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new RuntimeException("Vision validation API failed: HTTP " + response.statusCode() + " body=" + response.body());
        }

        String body = response.body().toLowerCase();
        return body.contains("pass") || body.contains("valid") || body.contains("true");
    }


    private static String resolveApiKey() {
        String openAi = System.getenv("OPENAI_API_KEY");
        if (openAi != null && !openAi.isBlank()) {
            return openAi.trim();
        }

        String gemini = System.getenv("GEMINI_API_KEY");
        if (gemini != null && !gemini.isBlank()) {
            return gemini.trim();
        }

        throw new IllegalArgumentException("Missing API key: set OPENAI_API_KEY or GEMINI_API_KEY in environment");
    }

    private static String escapeJson(String value) {
        return value
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n");
    }

    private static Path createCollage(List<Path> imagePaths, String fileName) throws Exception {
        if (imagePaths.isEmpty()) {
            throw new IllegalArgumentException("No images found for collage");
        }

        List<BufferedImage> images = new ArrayList<>();
        int width = 0;
        int height = 0;

        for (Path imagePath : imagePaths) {
            BufferedImage image = ImageIO.read(imagePath.toFile());
            if (image == null) continue;
            images.add(image);
            width = Math.max(width, image.getWidth());
            height += image.getHeight();
        }

        BufferedImage collage = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = collage.createGraphics();

        int currentY = 0;
        for (BufferedImage image : images) {
            g.drawImage(image, 0, currentY, null);
            currentY += image.getHeight();
        }
        g.dispose();

        Path collagePath = Path.of("screenshots", fileName + ".png");
        ImageIO.write(collage, "png", collagePath.toFile());
        return collagePath;
    }

`;

  pages.forEach((p) => {
    content += `    ${generateJavaCode(p).split('\n').join('\n    ')}\n\n`;
  });

  content += `}`;
  return content;
};
