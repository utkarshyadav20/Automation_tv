# Roku Automation (Appium alternative)

Appium is not the recommended path for Roku channel/device automation.
A practical and stable option is Roku ECP (External Control Protocol) over HTTP.

## Java helper

The class below improves reliability over a minimal `keypress` loop by:

- URL-encoding key names
- setting connect/read timeouts
- checking HTTP status codes
- exposing `launch`, `home`, and `activeApp` helpers

```java
package com.frameworkroku.client;

import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public class RokuClient {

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

    public void home() {
        post("/keypress/Home");
    }

    public void launch(String appId) {
        post("/launch/" + encode(appId));
    }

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
```

## ECP quick checks

```bash
# Home
curl -d '' http://<ROKU_IP>:8060/keypress/Home

# Launch app/channel by ID
curl -d '' http://<ROKU_IP>:8060/launch/<APP_ID>

# Current active app XML
curl http://<ROKU_IP>:8060/query/active-app
```
