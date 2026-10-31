import {
  NativeModules,
  PermissionsAndroid,
  Platform,
} from "react-native";

type WorkSessionNotificationModule = {
  isEnabled(): Promise<boolean>;
  setEnabled(enabled: boolean): Promise<void>;
  start(
    startedAt: number,
    requiredMinutes: number,
    previouslyLoggedMinutes: number,
  ): Promise<void>;
  stop(): Promise<void>;
};

function getNativeModule(): WorkSessionNotificationModule {
  const module = NativeModules.WorkSessionNotification as
    | WorkSessionNotificationModule
    | undefined;
  if (!module) {
    throw new Error("The Android work-session notification is unavailable.");
  }
  return module;
}

export async function getWorkSessionNotificationEnabled() {
  if (Platform.OS !== "android") return false;
  return getNativeModule().isEnabled();
}

export async function setWorkSessionNotificationEnabled(enabled: boolean) {
  if (Platform.OS !== "android") return;
  await getNativeModule().setEnabled(enabled);
}

export async function startWorkSessionNotification(
  startedAt: number,
  requiredMinutes: number,
  previouslyLoggedMinutes: number,
) {
  if (Platform.OS !== "android") return "disabled";

  if (!(await getNativeModule().isEnabled())) return "disabled";

  if (Number(Platform.Version) >= 33) {
    const permission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      {
        title: "Show work-session progress",
        message:
          "Allow notifications to keep your session timer and daily work progress visible while the app is in the background.",
        buttonPositive: "Allow",
        buttonNegative: "Not now",
      },
    );
    if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
      return "permission-denied";
    }
  }

  await getNativeModule().start(
    startedAt,
    requiredMinutes,
    previouslyLoggedMinutes,
  );
  return "started";
}

export async function stopWorkSessionNotification() {
  if (Platform.OS !== "android") return;
  await getNativeModule().stop();
}
