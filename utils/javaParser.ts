import { ActionType, AutomationStep, LocatorSubtype, WaitSubtype } from '../types';

export const parseJavaCodeToSteps = (code: string): AutomationStep[] => {
  const steps: AutomationStep[] = [];
  const lines = code.split('\n');

  lines.forEach((line) => {
    const trimmed = line.trim();

    // 1) Legacy/Appium locator lines
    const locatorMatch = trimmed.match(/wait\.until\(ExpectedConditions\.(elementToBeClickable|visibilityOfElementLocated)\((?:AppiumBy|By)\.(androidUIAutomator|xpath|id)\("([^"]*)"\)\)\)(?:\.click\(\))?;?/);
    if (locatorMatch) {
      const [, condition, type, value] = locatorMatch;
      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.LOCATOR,
        subtype: type === 'androidUIAutomator' ? LocatorSubtype.UI_AUTOMATOR : (type === 'xpath' ? LocatorSubtype.XPATH : LocatorSubtype.ID),
        value,
        actionValue: condition === 'elementToBeClickable' ? 'Click' : 'Visible'
      });
      return;
    }

    // 2) Roku comment markers generated for selectors
    const rokuMarker = trimmed.match(/\/\/ Roku-specific wait marker for (?:element id|xpath|ui text\/selector):\s*(.*)$/);
    if (rokuMarker) {
      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.LOCATOR,
        subtype: LocatorSubtype.UI_AUTOMATOR,
        value: rokuMarker[1],
        actionValue: 'Visible'
      });
      return;
    }

    // 3) Wait
    const waitMatch = trimmed.match(/Thread\.sleep\((\d+)(?:\s*\*\s*1000)?\);?/);
    if (waitMatch) {
      const isSec = trimmed.includes('* 1000');
      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.WAIT,
        subtype: isSec ? WaitSubtype.SEC : WaitSubtype.MS,
        value: waitMatch[1],
        actionValue: isSec ? 'sec' : 'ms'
      });
      return;
    }

    // 4) Capture + validation
    const captureMatch = trimmed.match(/captureAndValidate\(roku,\s*"([^"]+)"/);
    if (captureMatch) {
      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.CAPTURE,
        subtype: 'Image',
        value: captureMatch[1],
        actionValue: 'Auto'
      });
      return;
    }

    // 5) Roku DPAD steps
    const stepMatch = trimmed.match(/dpad\(roku,\s*"(Up|Down|Left|Right|Select|Back)",\s*(\d+)\);?/);
    if (stepMatch) {
      const keyToSubtype: Record<string, string> = {
        Up: 'DPAD_UP',
        Down: 'DPAD_DOWN',
        Left: 'DPAD_LEFT',
        Right: 'DPAD_RIGHT',
        Select: 'DPAD_CENTER',
        Back: 'BACK'
      };

      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.STEP,
        subtype: keyToSubtype[stepMatch[1]],
        value: '',
        actionValue: `${stepMatch[2]}x`
      });
      return;
    }

    // 6) Legacy Appium keypress fallback
    const legacyStepMatch = trimmed.match(/press\(driver, AndroidKey\.(\w+), (\d+)\);?/);
    if (legacyStepMatch) {
      steps.push({
        id: Math.random().toString(36).substr(2, 9),
        type: ActionType.STEP,
        subtype: legacyStepMatch[1],
        value: '',
        actionValue: `${legacyStepMatch[2]}x`
      });
    }
  });

  return steps;
};
