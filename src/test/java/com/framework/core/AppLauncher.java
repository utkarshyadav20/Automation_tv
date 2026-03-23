package com.framework.core;

import io.appium.java_client.android.AndroidDriver;
import org.testng.Assert;
import com.framework.config.ConfigLoader;

public class AppLauncher {

    private static final int DEFAULT_TIMEOUT = 10; // seconds
    private static final int MAX_RETRIES = 3;

    /* ================= ANDROID TV (KWTX) ================= */

    public static void launchApp() throws Exception {
        String packageName = ConfigLoader.get("PACKAGE_NAME");
        if (packageName == null || packageName.isEmpty()) {
            System.out.println("⚠️ Warning: PACKAGE_NAME not found in config. Using fallback: com.quickplay.app.graymedia.kwtx");
            packageName = "com.quickplay.app.graymedia.kwtx"; // Fallback
        }

        System.out.println("🚀 Launching App: " + packageName);

        String launchActivity = ConfigLoader.get("LAUNCH_ACTIVITY");
        if (launchActivity == null || launchActivity.isEmpty()) {
            launchActivity = "com.quickplay.app.ui.splash.SplashActivity"; // Fallback
        }

        AndroidDriver driver = DriverManager.getDriver();
        launchAppWithSplashRetry(
                driver,
                packageName + "/" + launchActivity,
                DriverManager.getUdid());
    }

    public static void closeApp() throws Exception {
        Appinstaller.forceStop(
                DriverManager.getUdid(),
                "com.quickplay.app.graymedia.kwtx");
        System.out.println("KWTX App Closed");
    }

    /* ================= ANDROID TV (ANF) ================= */

    public static void launchAppANF() throws Exception {
        AndroidDriver driver = DriverManager.getDriver();
        launchAppWithSplashRetry(
                driver,
                "com.quickplay.app.graymedia.wanf/com.quickplay.app.ui.splash.SplashActivity",
                DriverManager.getUdid());
    }

    public static void closeAppANF() throws Exception {
        Appinstaller.forceStop(
                DriverManager.getUdid(),
                "com.quickplay.app.graymedia.wanf");
        System.out.println("ANF App Closed");
    }

    /* ================= FIRE TV ================= */

    public static void launchFireTVApp() throws Exception {
        AndroidDriver driver = FireTVDriverManager.getDriver();
        launchAppWithSplashRetry(
                driver,
                "com.quickplay.app.graymedia.kwtx/com.quickplay.app.ui.splash.SplashActivity",
                FireTVDriverManager.getUdid());
    }

    public static void closeFireTVApp() throws Exception {
        Appinstaller.forceStop(
                FireTVDriverManager.getUdid(),
                "com.quickplay.app.graymedia.firetv");
        System.out.println("Fire TV App Closed");
    }

    /* ================= FIRE TV WANF================= */

    public static void launchFireTVAppWANF() throws Exception {
        AndroidDriver driver = FireTVDriverManager.getDriver();
        launchAppWithSplashRetry(
                driver,
                "com.quickplay.app.graymedia.wanf/com.quickplay.app.ui.splash.SplashActivity",
                FireTVDriverManager.getUdid());
    }

    public static void closeFireTVAppWANF() throws Exception {
        Appinstaller.forceStop(
                FireTVDriverManager.getUdid(),
                "com.quickplay.app.graymedia.wanf");
        System.out.println("Fire TV App Closed");
    }

    /* ================= CORE SPLASH RETRY LOGIC ================= */

    private static void launchAppWithSplashRetry(
            AndroidDriver driver,
            String fullActivityName,
            String udid) throws Exception {

        boolean splashVisible = false;
        int attempts = 0;

        String packageName = getPackageName(fullActivityName);

        while (attempts < MAX_RETRIES && !splashVisible) {

            // Start app
            // Use native Appium capabilities to launch the app without requiring insecure adb_shell server flags
            driver.activateApp(packageName);

            Thread.sleep(1000);

            splashVisible = waitForSplashActivity(
                    driver,
                    fullActivityName,
                    DEFAULT_TIMEOUT);

            if (!splashVisible) {
                System.out.println("Splash not detected, retrying...");
                Appinstaller.forceStop(udid, packageName);
                Thread.sleep(500);
            }

            attempts++;
        }

        Assert.assertTrue(
                splashVisible,
                "Splash activity could not be detected after " + MAX_RETRIES + " retries!");

        System.out.println("Splash activity detected ✅");
    }

    /* ================= HELPERS ================= */

    private static boolean waitForSplashActivity(
            AndroidDriver driver,
            String activityName,
            int timeoutSeconds) throws InterruptedException {

        int elapsed = 0;
        int pollInterval = 500;
        String activityToMatch = activityName.substring(activityName.lastIndexOf("/") + 1);

        System.out.println("⌛ Waiting for app to reach " + activityToMatch + " (or HomeActivity)...");

        while (elapsed < timeoutSeconds * 1000) {
            try {
                String currentActivity = driver.currentActivity();
                System.out.println("Current activity: " + currentActivity);

                if (currentActivity != null && (currentActivity.contains(activityToMatch) ||
                        currentActivity.contains("HomeActivity") ||
                        currentActivity.contains("MainActivity"))) {
                    System.out.println("✅ Target activity reached: " + currentActivity);
                    return true;
                }
            } catch (Exception ignored) {
            }

            Thread.sleep(pollInterval);
            elapsed += pollInterval;
        }
        return false;
    }

    private static String getPackageName(String fullActivityName) {
        return fullActivityName.contains("/")
                ? fullActivityName.split("/")[0]
                : fullActivityName;
    }
}