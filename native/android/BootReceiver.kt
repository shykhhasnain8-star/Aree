package com.hasnain.areesha

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONObject

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "areesha_reminders",
                "Areesha reminders",
                NotificationManager.IMPORTANCE_HIGH
            )
            channel.description = "Daily reminders from Areesha"
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)
        }

        val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
        val ids = prefs.getString("all_ids", "") ?: return
        val scheduler = ReminderScheduler(context)

        ids.split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .forEach { id ->
                val raw = prefs.getString("reminder_$id", null) ?: return@forEach
                try {
                    val item = JSONObject(raw)
                    if (item.optBoolean("enabled", true)) {
                        scheduler.schedule(item)
                    }
                } catch (_: Exception) {
                    // Ignore malformed reminder entry
                }
            }
    }
}
