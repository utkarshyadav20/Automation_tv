package com.frameworkroku.client;

import java.io.File;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.concurrent.TimeUnit;

/**
 * Robust Screenshot Utility.
 * Uses verified curl.exe commands with verbose logging for debugging.
 */
public class RokuScreenshotUtil {

    private static String ip;
    private static String username;
    private static String password;
    private static String folder;
    private static String appId = "dev";

    public static void init(String ipAddr, String user, String pass, String screenshotFolder) {
        ip = ipAddr;
        username = user;
        password = pass;
        folder = screenshotFolder.endsWith(File.separator) ? screenshotFolder : screenshotFolder + File.separator;

        File dir = new File(folder);
        if (!dir.exists())
            dir.mkdirs();

        System.out.println("📸 Roku Screenshot Util Initialized for IP: " + ip);
    }

    public static void setAppId(String id) {
        appId = id;
    }

    public static String takeScreenshot(String name) {
        String output = folder + name + ".jpg";
        try {
            System.out.println("📸 Taking screenshot: " + name);

            // Step 1: Trigger
            runCommand(new String[] {
                    "curl.exe", "--digest", "-u", username + ":" + password,
                    "-X", "POST",
                    "-F", "mysubmit=Screenshot",
                    "-F", "passwd=" + password,
                    "http://" + ip + "/plugin_inspect"
            }, "Trigger");

            Thread.sleep(3000);

            // Step 2: Download
            // We use the pkgs/[appId].jpg path which was verified manually
            runCommand(new String[] {
                    "curl.exe", "--digest", "-u", username + ":" + password,
                    "--fail", // Return non-zero if HTTP error
                    "http://" + ip + "/pkgs/" + appId + ".jpg",
                    "-o", output
            }, "Download");

            File f = new File(output);
            if (f.exists() && f.length() > 5000) { // Should be larger than the portal HTML
                System.out.println("✅ Saved Screenshot: " + output + " (" + f.length() + " bytes)");
                return f.getAbsolutePath();
            } else {
                System.err.println(
                        "⚠ Downloaded file is too small or missing (" + (f.exists() ? f.length() : "N/A") + " bytes).");
            }
        } catch (Exception e) {
            System.err.println("❌ Screenshot Error [" + name + "]: " + e.getMessage());
        }
        return null;
    }

    private static void runCommand(String[] cmd, String label) throws Exception {
        ProcessBuilder pb = new ProcessBuilder(cmd);
        pb.redirectErrorStream(true);
        Process p = pb.start();

        StringBuilder output = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }
        }

        if (!p.waitFor(30, TimeUnit.SECONDS)) {
            p.destroyForcibly();
            throw new RuntimeException(label + " timed out");
        }

        if (p.exitValue() != 0) {
            System.err.println("❌ Command failed: " + label + "\nOutput: " + output.toString());
            throw new RuntimeException(label + " failed with code " + p.exitValue());
        }
    }
}
