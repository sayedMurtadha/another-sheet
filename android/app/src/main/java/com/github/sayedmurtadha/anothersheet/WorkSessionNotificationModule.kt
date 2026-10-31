package com.github.sayedmurtadha.anothersheet

import android.content.Intent
import android.os.Build
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

class WorkSessionNotificationModule(
  reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {
  override fun getName() = "WorkSessionNotification"

  @ReactMethod
  fun isEnabled(promise: Promise) {
    promise.resolve(
      reactApplicationContext
        .getSharedPreferences(PREFERENCES_NAME, android.content.Context.MODE_PRIVATE)
        .getBoolean(EXTRA_ENABLED, true)
    )
  }

  @ReactMethod
  fun setEnabled(enabled: Boolean, promise: Promise) {
    try {
      reactApplicationContext
        .getSharedPreferences(PREFERENCES_NAME, android.content.Context.MODE_PRIVATE)
        .edit()
        .putBoolean(EXTRA_ENABLED, enabled)
        .apply()

      if (!enabled) {
        reactApplicationContext.stopService(
          Intent(reactApplicationContext, WorkSessionNotificationService::class.java)
        )
      }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("WORK_NOTIFICATION_SETTING_FAILED", error)
    }
  }

  @ReactMethod
  fun start(
    startedAt: Double,
    requiredMinutes: Int,
    previouslyLoggedMinutes: Double,
    promise: Promise
  ) {
    try {
      val intent = Intent(reactApplicationContext, WorkSessionNotificationService::class.java).apply {
        putExtra(WorkSessionNotificationService.EXTRA_STARTED_AT, startedAt.toLong())
        putExtra(WorkSessionNotificationService.EXTRA_REQUIRED_MINUTES, requiredMinutes)
        putExtra(
          WorkSessionNotificationService.EXTRA_PREVIOUSLY_LOGGED_MINUTES,
          previouslyLoggedMinutes
        )
      }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        reactApplicationContext.startForegroundService(intent)
      } else {
        reactApplicationContext.startService(intent)
      }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("WORK_NOTIFICATION_START_FAILED", error)
    }
  }

  @ReactMethod
  fun stop(promise: Promise) {
    try {
      reactApplicationContext.stopService(
        Intent(reactApplicationContext, WorkSessionNotificationService::class.java)
      )
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("WORK_NOTIFICATION_STOP_FAILED", error)
    }
  }

  companion object {
    private const val PREFERENCES_NAME = "work_session_notification"
    private const val EXTRA_ENABLED = WorkSessionNotificationService.EXTRA_ENABLED
  }
}

class WorkSessionNotificationPackage : ReactPackage {
  override fun createNativeModules(
    reactContext: ReactApplicationContext
  ) = listOf(WorkSessionNotificationModule(reactContext))

  override fun createViewManagers(
    reactContext: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
