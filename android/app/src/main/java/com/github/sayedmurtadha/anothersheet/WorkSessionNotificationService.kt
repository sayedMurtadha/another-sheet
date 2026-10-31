package com.github.sayedmurtadha.anothersheet

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import java.util.Calendar

class WorkSessionNotificationService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private var startedAt = 0L
  private var requiredMinutes = 0
  private var previouslyLoggedMinutes = 0.0
  private val notificationManager by lazy {
    getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
  }

  private val refreshNotification = object : Runnable {
    override fun run() {
      if (startedAt <= 0L) return
      notificationManager.notify(NOTIFICATION_ID, buildNotification())
      handler.postDelayed(this, UPDATE_INTERVAL_MS)
    }
  }

  override fun onCreate() {
    super.onCreate()
    createNotificationChannel()
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (!preferences().getBoolean(EXTRA_ENABLED, true)) {
      stopSelf(startId)
      return START_NOT_STICKY
    }

    startedAt = intent?.getLongExtra(EXTRA_STARTED_AT, 0L)
      ?: preferences().getLong(EXTRA_STARTED_AT, 0L)
    requiredMinutes = intent?.getIntExtra(EXTRA_REQUIRED_MINUTES, 0)
      ?: preferences().getInt(EXTRA_REQUIRED_MINUTES, 0)
    previouslyLoggedMinutes = intent?.getDoubleExtra(EXTRA_PREVIOUSLY_LOGGED_MINUTES, 0.0)
      ?: preferences().getLong(EXTRA_PREVIOUSLY_LOGGED_MINUTES, 0L).toDouble()

    if (startedAt <= 0L || requiredMinutes <= 0) {
      stopSelf(startId)
      return START_NOT_STICKY
    }

    preferences().edit()
      .putLong(EXTRA_STARTED_AT, startedAt)
      .putInt(EXTRA_REQUIRED_MINUTES, requiredMinutes)
      .putLong(
        EXTRA_PREVIOUSLY_LOGGED_MINUTES,
        previouslyLoggedMinutes.toLong()
      )
      .apply()

    startForeground(NOTIFICATION_ID, buildNotification())
    handler.removeCallbacks(refreshNotification)
    handler.postDelayed(refreshNotification, UPDATE_INTERVAL_MS)
    return START_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(refreshNotification)
    preferences().edit()
      .remove(EXTRA_STARTED_AT)
      .remove(EXTRA_REQUIRED_MINUTES)
      .remove(EXTRA_PREVIOUSLY_LOGGED_MINUTES)
      .apply()
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun buildNotification(): Notification {
    val now = System.currentTimeMillis()
    val todayStart = Calendar.getInstance().apply {
      set(Calendar.HOUR_OF_DAY, 0)
      set(Calendar.MINUTE, 0)
      set(Calendar.SECOND, 0)
      set(Calendar.MILLISECOND, 0)
    }.timeInMillis
    val sessionTodayStart = maxOf(startedAt, todayStart)
    val sessionMinutesToday = if (now > sessionTodayStart) {
      (now - sessionTodayStart) / 60_000.0
    } else {
      0.0
    }
    val totalTodayMinutes = previouslyLoggedMinutes + sessionMinutesToday
    val remainingMinutes = (requiredMinutes - totalTodayMinutes).coerceAtLeast(0.0)
    val progressMinutes = totalTodayMinutes.toInt().coerceIn(0, requiredMinutes)
    val contentText = if (remainingMinutes > 0) {
      "${formatDuration(totalTodayMinutes)} of ${formatDuration(requiredMinutes.toDouble())} today · ${formatDuration(remainingMinutes)} left"
    } else {
      "${formatDuration(totalTodayMinutes - requiredMinutes.toDouble())} extra today"
    }
    val openAppIntent = packageManager.getLaunchIntentForPackage(packageName)
    val contentIntent = openAppIntent?.let {
      PendingIntent.getActivity(
        this,
        0,
        it,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
    }

    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, CHANNEL_ID)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(this)
    }

    builder
      .setSmallIcon(android.R.drawable.ic_menu_my_calendar)
      .setContentTitle("Work session in progress")
      .setContentText(contentText)
      .setSubText("Daily work progress")
      .setCategory(Notification.CATEGORY_PROGRESS)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setShowWhen(true)
      .setWhen(startedAt)
      .setUsesChronometer(true)
      .setProgress(requiredMinutes, progressMinutes, false)
      .setVisibility(Notification.VISIBILITY_PRIVATE)
      .setContentIntent(contentIntent)

    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      @Suppress("DEPRECATION")
      builder.setPriority(Notification.PRIORITY_LOW)
    }

    return builder.build()
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      notificationManager.createNotificationChannel(
        NotificationChannel(
          CHANNEL_ID,
          "Work session",
          NotificationManager.IMPORTANCE_LOW
        ).apply {
          description = "Shows elapsed work time and today's required-hours progress."
          setShowBadge(false)
        }
      )
    }
  }

  private fun preferences() =
    getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)

  private fun formatDuration(minutes: Double): String {
    val roundedMinutes = minutes.toInt().coerceAtLeast(0)
    val hours = roundedMinutes / 60
    val remainder = roundedMinutes % 60
    return when {
      hours == 0 -> "${remainder}m"
      remainder == 0 -> "${hours}h"
      else -> "${hours}h ${remainder}m"
    }
  }

  companion object {
    const val EXTRA_STARTED_AT = "startedAt"
    const val EXTRA_REQUIRED_MINUTES = "requiredMinutes"
    const val EXTRA_PREVIOUSLY_LOGGED_MINUTES = "previouslyLoggedMinutes"
    const val EXTRA_ENABLED = "enabled"

    private const val CHANNEL_ID = "work_session_progress"
    private const val NOTIFICATION_ID = 7401
    private const val PREFERENCES_NAME = "work_session_notification"
    private const val UPDATE_INTERVAL_MS = 60_000L
  }
}
