package Runner;

import com.framework.core.Appinstaller;
import com.framework.core.AppiumServerManager;
import com.framework.core.DriverManager;
import com.framework.flows.GrayTVAutomation;
import com.framework.config.ConfigLoader;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Parameters;
import org.testng.annotations.Test;

import java.time.Duration;

public class AndroidTVOnlyRunner {

    // Only needed if we want to run web stuff, but kept for compatibility logic if
    // any helpers need it
    public static WebDriver driver;
    public static WebDriverWait wait;

    @BeforeClass
    @Parameters({ "kwtxApkPath", "kwtxPackage" })
    public void setup(@org.testng.annotations.Optional("") String apkPath,
            @org.testng.annotations.Optional("com.quickplay.app.graymedia.kwtx") String packageName) throws Exception {

        String udid = DriverManager.getUdid();
        System.out.println("🚀 Setting up Runner for UDID: " + udid);

        // Ensure ADB is connected to the network device (crucial for Docker)
        if (udid != null && !udid.isEmpty()) {
            Appinstaller.connectingdevice(udid);
        }

        AppiumServerManager.startServer();

        // Use config if parameters are empty
        if (apkPath == null || apkPath.isEmpty() || apkPath.equals("null")) {
            apkPath = ConfigLoader.get("APK_PATH");
        }

        if (packageName == null || packageName.isEmpty() || packageName.contains("com.quickplay.app.graymedia.kwtx")) {
            String configPackage = ConfigLoader.get("PACKAGE_NAME");
            if (!configPackage.isEmpty()) {
                packageName = configPackage;
            }
        }

        System.out.println("Using Package: " + packageName);
        Appinstaller.forceStop(udid, packageName);

        if (apkPath != null && !apkPath.isEmpty() && !apkPath.equals("null")) {
            System.out.println("Installing APK from: " + apkPath);
            Appinstaller.install(udid, apkPath);
        } else {
            System.out.println("No APK path provided. Skipping installation (assuming App is already installed).");
        }
    }

    // ... Tests ...

    @AfterClass
    @Parameters({ "kwtxApkPath", "kwtxPackage" })
    public void teardown(@org.testng.annotations.Optional("") String apkPath,
            @org.testng.annotations.Optional("com.quickplay.app.graymedia.kwtx") String packageName) throws Exception {
        String udid = DriverManager.getUdid();
        AppiumServerManager.stopServer();
        // Appinstaller.uninstall(udid, packageName); // Optional: keep app installed
        // for debugging
        System.out.println("Cleanup completed");
    }

    @Test(priority = 0)
    public void captureHomeScreen() throws Exception {
        GrayTVAutomation.homeScreen();
    }

    @Test(priority = 1)
    public void captureNewsScreen() throws Exception {
        GrayTVAutomation.NewsScreen();
    }

    @Test(priority = 2)
    public void captureWeatherScreen() throws Exception {
        GrayTVAutomation.Weather();
    }

    @Test(priority = 3)
    public void captureSportsScreen() throws Exception {
        GrayTVAutomation.Sports();
    }

    @Test(priority = 4)
    public void captureSearchScreen() throws Exception {
        GrayTVAutomation.Search();
    }

    @Test(priority = 5)
    public void captureGuideScreen() throws Exception {
        GrayTVAutomation.Guide();
    }

    @Test(priority = 6)
    public void captureDetailScreen() throws Exception {
        GrayTVAutomation.DetailScreen();
    }

    @Test(priority = 7)
    public void captureSettingsScreen() throws Exception {
        GrayTVAutomation.SettingsScreen();
    }

}
