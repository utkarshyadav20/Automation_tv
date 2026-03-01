
export enum ActionType {
  LOCATOR = 'Locator',
  WAIT = 'Wait',
  CAPTURE = 'Capture',
  STEP = 'Step'
}

export enum LocatorSubtype {
  UI_AUTOMATOR = 'UI Automator',
  XPATH = 'XPath',
  ID = 'ID'
}

export enum WaitSubtype {
  SEC = 'sec',
  MS = 'ms'
}

export enum CaptureSubtype {
  IMAGE = 'Image',
  LOGS = 'Logs'
}

export enum StepSubtype {
  UP = 'DPAD_UP',
  DOWN = 'DPAD_DOWN',
  LEFT = 'DPAD_LEFT',
  RIGHT = 'DPAD_RIGHT',
  CENTER = 'DPAD_CENTER',
  BACK = 'BACK'
}

export interface AutomationStep {
  id: string;
  type: ActionType;
  subtype: string;
  value: string;
  actionValue: string; // Used for click/count/unit
}

export interface PageFlow {
  id: string;
  name: string;
  steps: AutomationStep[];
}
