package com.channsoung.studyactivity

import android.app.PendingIntent
import android.content.Context
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL = "study-countdown"
private const val TAG = "study-countdown"
private const val ID = 1

/** Shows the countdown as a quiet notification, which Android also puts on the lock screen. */
class StudyActivityModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("StudyActivity")

    // Shows the timer, or changes the one that is showing. Times are milliseconds since 1970.
    AsyncFunction("show") { subject: String, startsAt: Double, endsAt: Double, pausedAt: String?, countsUp: Boolean ->
      show(subject, startsAt.toLong(), endsAt.toLong(), pausedAt, countsUp)
    }

    AsyncFunction("hide") {
      NotificationManagerCompat.from(context).cancel(TAG, ID)
    }
  }

  private fun show(subject: String, startsAt: Long, endsAt: Long, pausedAt: String?, countsUp: Boolean) {
    val manager = NotificationManagerCompat.from(context)
    if (!manager.areNotificationsEnabled()) return
    manager.createNotificationChannel(
      NotificationChannelCompat.Builder(CHANNEL, NotificationManagerCompat.IMPORTANCE_LOW)
        .setName("Study countdown")
        .setShowBadge(false)
        .build()
    )

    val notification = NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(smallIcon())
      .setContentTitle(subject)
      .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setContentIntent(openApp())
    // The same as setRequestPromotedOngoing. Older versions of Android ignore it.
    notification.extras.putBoolean("android.requestPromotedOngoing", true)

    if (pausedAt != null) {
      notification.setContentText(if (countsUp) "Paused at $pausedAt" else "Paused, $pausedAt left").setShowWhen(false)
    } else {
      // Android counts by itself and removes it at the end, even if the app is closed.
      notification
        .setContentText("Studying")
        .setWhen(if (countsUp) startsAt else endsAt)
        .setShowWhen(true)
        .setUsesChronometer(true)
        .setChronometerCountDown(!countsUp)
        .setTimeoutAfter(maxOf(1L, endsAt - System.currentTimeMillis()))
    }

    try {
      manager.notify(TAG, ID, notification.build())
    } catch (_: SecurityException) {
      // Notifications were switched off just now. The timer never depends on them.
    }
  }

  private fun openApp(): PendingIntent? {
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  }

  /** The picture that expo-notifications adds from app.json. */
  private fun smallIcon(): Int {
    val id = context.resources.getIdentifier("notification_icon", "drawable", context.packageName)
    return if (id != 0) id else context.applicationInfo.icon
  }
}
