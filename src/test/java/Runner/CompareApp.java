package Runner;

import com.framework.core.Appinstaller;
import com.framework.core.AppiumServerManager;
import com.framework.core.DriverManager;
import com.framework.flows.GrayTVAutomation;
import com.framework.config.ConfigLoader;
import com.framework.utils.ChromePopupHandler;
import com.framework.utils.FileUploader;
import com.framework.utils.ScreenshotCleanupUtil;
import com.framework.utils.CSVUploader;

import io.github.bonigarcia.wdm.WebDriverManager;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import org.testng.annotations.*;

import java.time.Duration;

public class CompareApp {

    public static WebDriver driver;
    public static WebDriverWait wait;

    private static final String SCREENSHOT_FOLDER = "C:\\GrayTV\\screenshots";
   // private static final String CSV_PATH = "C:\\GrayTV\\mapping\\figma_mapping.csv";

    @BeforeClass
    @Parameters({"kwtxApkPath", "kwtxPackage"})
    public void setup(@org.testng.annotations.Optional("") String apkPath, 
                     @org.testng.annotations.Optional("") String packageName) throws Exception {

        String udid = DriverManager.getUdid();
        AppiumServerManager.startServer();

        WebDriverManager.chromedriver().setup();
        driver = new ChromeDriver();
        driver.manage().window().maximize();

        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
        wait = new WebDriverWait(driver, Duration.ofSeconds(20));

        driver.get("https://compare.abhijeetpunia.com/");
        System.out.println("Website launched successfully");

        // Use config if parameters are empty
        if (apkPath == null || apkPath.isEmpty() || apkPath.equals("null")) {
            apkPath = ConfigLoader.get("APK_PATH");
        }

        if (packageName == null || packageName.isEmpty() || packageName.equals("null") || packageName.isEmpty()) {
            packageName = ConfigLoader.get("PACKAGE_NAME", "com.quickplay.app.graymedia.kwtx");
        }

        Appinstaller.forceStop(udid, packageName);
        Appinstaller.install(udid, apkPath);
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

    @Test(priority = 8)
    public void launchWebPortal() throws Exception {
        WebDriverManager.chromedriver().setup();
        driver = new ChromeDriver();
        driver.manage().window().maximize();

        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
        wait = new WebDriverWait(driver, Duration.ofSeconds(20));

        driver.get("https://compare.abhijeetpunia.com/");
        System.out.println("Website launched successfully");
    }

    @Test(priority = 9)
    public void uploadScreenshotsAndCSV() throws Exception {

        System.out.println("⬆ Uploading screenshots + CSV");

        driver.navigate().refresh();
        wait.until(ExpectedConditions.presenceOfElementLocated(By.xpath("//div[contains(@class,'cursor-pointer')]")));



    FileUploader.uploadFromFolder(driver, wait, SCREENSHOT_FOLDER);
        ChromePopupHandler.handleChromeUploadPopup(driver);


        String csvPath = new java.io.File(
                CompareApp.class
                        .getClassLoader()
                        .getResource("figma_mapping.csv")
                        .toURI()
        ).getAbsolutePath();

        System.out.println("Resolved CSV Path = " + csvPath);

        CSVUploader.uploadCSV(driver, wait, csvPath);
        Thread.sleep(30000);
        ChromePopupHandler.handleChromeUploadPopup(driver);


//        WebElement CompareBtn = wait.until(ExpectedConditions.elementToBeClickable(By.xpath("//button[@class='bg-black dark:bg-white text-white dark:text-black px-[16px] py-[11.798px] rounded-[7.26px] flex items-center gap-[9.075px] text-[14px] font-semibold hover:bg-black/90 dark:hover:bg-white/90 transition-colors ']")));
//        CompareBtn.click();
//        driver.findElement(By.xpath("//button[contains(@class,'bg-white')]")).click();


        ScreenshotCleanupUtil.deleteAllScreenshots(SCREENSHOT_FOLDER);

        WebElement CompareBtn = wait.until(ExpectedConditions.elementToBeClickable(By.xpath("//button[@class='bg-black dark:bg-white text-white dark:text-black px-[16px] py-[11.798px] rounded-[7.26px] flex items-center gap-[9.075px] text-[14px] font-semibold hover:bg-black/90 dark:hover:bg-white/90 transition-colors ']")));
        CompareBtn.click();

        System.out.println(" Upload completed successfully");
    }

    @AfterClass
    @Parameters({"kwtxApkPath", "kwtxPackage"})
    public void teardown(String apkPath, String packageName) throws Exception {
        String udid = DriverManager.getUdid();
        AppiumServerManager.stopServer();
        Appinstaller.uninstall(udid, packageName);
        System.out.println("Cleanup completed");
    }
}