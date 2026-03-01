package com.frameworkroku.tests.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.MediaEntityBuilder;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.frameworkroku.client.RokuClient;
import com.frameworkroku.client.RokuScreenshotUtil;
import io.github.cdimascio.dotenv.Dotenv;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.BeforeSuite;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class RokuBaseTest {

    protected static ExtentReports extent;
    protected ExtentTest test;
    protected RokuClient roku;
    protected String ip;
    protected String user;
    protected String pass;
    protected String appId;
    protected List<String> testSteps;

    @BeforeSuite
    public void suiteSetup() {
        ExtentSparkReporter spark = new ExtentSparkReporter("test-output/ExtentReport.html");
        extent = new ExtentReports();
        extent.attachReporter(spark);
    }

    @BeforeClass
    public void setup() {
        Dotenv dotenv = Dotenv.load();
        ip = dotenv.get("ROKU_IP");
        user = dotenv.get("ROKU_DEV_USER");
        pass = dotenv.get("ROKU_DEV_PASS");
        appId = "dev";

        roku = new RokuClient(ip);
        RokuScreenshotUtil.init(ip, user, pass, "test-output/screenshots");
        RokuScreenshotUtil.setAppId(appId);

        testSteps = new ArrayList<>();
    }

    @AfterMethod
    public void tearDown(ITestResult result) {
        if (result.getStatus() == ITestResult.FAILURE) {
            test.fail("Test Case Failed: " + result.getThrowable());
        } else if (result.getStatus() == ITestResult.SKIP) {
            test.skip("Test Case Skipped");
        }
        extent.flush();
    }

    @AfterSuite
    public void suiteTearDown() {
        extent.flush();
    }

    protected void captureStep(String stepName) {
        String absolutePath = RokuScreenshotUtil.takeScreenshot(stepName);
        if (absolutePath != null) {
            testSteps.add(absolutePath);
            // Use relative path for HTML report to show images correctly
            String relativePath = "screenshots/" + stepName + ".jpg";
            test.info("Screenshot: " + stepName,
                    MediaEntityBuilder.createScreenCaptureFromPath(relativePath).build());
        } else {
            test.warning("Failed to capture screenshot for step: " + stepName);
        }
    }

    protected void attachCollage(String collagePath, String name) {
        if (collagePath != null) {
            // Collage is usually in screenshots/collages/
            String relativePath = "screenshots/collages/" + new File(collagePath).getName();
            test.info("Final Collage: " + name,
                    MediaEntityBuilder.createScreenCaptureFromPath(relativePath).build());
        }
    }
}
