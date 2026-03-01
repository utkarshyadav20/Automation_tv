package com.frameworkroku.tests;

import com.frameworkroku.tests.base.RokuBaseTest;
import com.frameworkroku.utils.AIResult;
import com.frameworkroku.utils.AIValidator;
import com.frameworkroku.utils.ImageCollageUtil;
import org.testng.Assert;
import org.testng.annotations.Test;

public class RokuSanityTest extends RokuBaseTest {

    @Test(description = "Verify KWTX App Launch and Basic Navigation")
    public void testAppLaunchAndNavigation() throws InterruptedException {
        test = extent.createTest("KWTX Sanity Test", "Verify Launch and Core flow");

        // 1. Launch App
        test.info("Launching App: " + appId);
        roku.launch(appId);
        Thread.sleep(15000);
        captureStep("Launched_Home");

        // 2. Navigate Down
        test.info("Navigating Down");
        roku.press("Down", 1);
        Thread.sleep(5000);
        captureStep("Navigated_Down");

        // 3. Select Content
        test.info("Selecting Content");
        roku.press("Select", 1);
        roku.press("Select", 1);
        Thread.sleep(10000); // Wait for transition
        roku.press("Select", 1);
        captureStep("Play_Back_Screen");

        // 4. Validate with AI
        test.info("Generating Collage for AI validation");
        String collagePath = ImageCollageUtil.createVerticalCollage(testSteps, "Sanity_Flow_Collage");
        Assert.assertNotNull(collagePath, "Collage generation failed");

        String prompt = "The provided image contains multiple Roku screens captured in sequence. " +
                "Do not treat them as identical. Validate UI state changes between steps: " +
                "Home screen → Focus change → Playback screen with player controls (DRM black video expected). " +
                "If progression is correct and no crash is visible, reply PASS. Otherwise reply FAIL.";

        test.info("Sending collage to Agent for final verdict...");
        AIResult result = AIValidator.validateImage(collagePath, prompt);

        if (result.isPassed()) {
            test.pass("Agent Validation Passed: " + result.getReason());
        } else {
            test.fail("Agent Validation Failed: " + result.getReason());
            Assert.fail("Agent detected UI issue: " + result.getReason());
        }
    }
}
