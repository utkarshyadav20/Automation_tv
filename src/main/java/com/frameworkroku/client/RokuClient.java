package com.frameworkroku.client;

import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Client for sending External Control Protocol (ECP) commands to Roku.
 * Improved reliability with timeouts, encoding, and status checks.
 */
public class RokuClient {

    private final String baseUrl;

    public RokuClient(String ip) {
        this.baseUrl = "http://" + ip + ":8060";
    }

    /**
     * Sends a keypress command to the Roku device.
     */
    public void press(String key, int times) {
        for (int i = 0; i < times; i++) {
            post("/keypress/" + encode(key));
            sleep(300);
        }
    }

    /**
     * Presses the Home button.
     */
    public void home() {
        post("/keypress/Home");
    }

    /**
     * Launches a specific application by its App ID.
     */
    public void launch(String appId) {
        post("/launch/" + encode(appId));
    }

    /**
     * Queries the currently active app.
     */
    public String activeApp() {
        return get("/query/active-app");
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
            if (con != null) {
                con.disconnect();
            }
        }
    }

    private String get(String path) {
        HttpURLConnection con = null;
        try {
            URL url = new URL(baseUrl + path);
            con = (HttpURLConnection) url.openConnection();
            con.setRequestMethod("GET");
            con.setConnectTimeout(5000);
            con.setReadTimeout(5000);
            int code = con.getResponseCode();
            if (code < 200 || code >= 300) {
                throw new RuntimeException("Roku GET failed " + path + " -> HTTP " + code);
            }
            try (InputStream in = con.getInputStream()) {
                return new String(in.readAllBytes(), StandardCharsets.UTF_8);
            }
        } catch (IOException e) {
            throw new RuntimeException("Roku GET failed: " + path, e);
        } finally {
            if (con != null) {
                con.disconnect();
            }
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
