package com.hasnain.areesha

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

@CapacitorPlugin(
    name = "NativeReminders",
    permissions = [
        Permission(alias = "notifications", strings = [Manifest.permission.POST_NOTIFICATIONS])
    ]
)
class ReminderPlugin : Plugin() {

    @PluginMethod
    fun requestPermissions(call: PluginCall) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                requestPermissionForAlias("notifications", call, "notificationsCallback")
                return
            }
        }
        checkExactAlarmAndResolve(call, nm.areNotificationsEnabled())
    }

    @PermissionCallback
    private fun notificationsCallback(call: PluginCall) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED && nm.areNotificationsEnabled()
        } else {
            nm.areNotificationsEnabled()
        }
        checkExactAlarmAndResolve(call, granted)
    }

    private fun checkExactAlarmAndResolve(call: PluginCall, notificationsGranted: Boolean) {
        var exactAlarmSettingsOpened = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            if (!am.canScheduleExactAlarms()) {
                try {
                    val intent = Intent(
                        Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                        Uri.parse("package:${context.packageName}")
                    ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    activity?.startActivity(intent) ?: context.startActivity(intent)
                    exactAlarmSettingsOpened = true
                } catch (_: Exception) {
                    exactAlarmSettingsOpened = false
                }
            }
        }
        val ret = JSObject()
        ret.put("granted", notificationsGranted)
        ret.put("exactAlarmSettingsOpened", exactAlarmSettingsOpened)
        call.resolve(ret)
    }

    @PluginMethod
    fun replaceAll(call: PluginCall) {
        try {
            val reminders = call.getArray("reminders") ?: JSONArray()
            val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
            val editor = prefs.edit()
            val old = prefs.getString("all_ids", "") ?: ""
            old.split(",").map { it.trim() }.filter { it.isNotEmpty() }.forEach { oldId ->
                cancelAlarm(oldId)
                editor.remove("reminder_$oldId")
            }
            createChannel()
            val ids = mutableListOf<String>()
            val scheduler = ReminderScheduler(context)
            for (i in 0 until reminders.length()) {
                val rawObj = reminders.opt(i) as? JSONObject ?: continue
                val id = rawObj.optString("id", "").trim()
                val time = rawObj.optString("time", "").trim()
                if (id.isEmpty() || time.isEmpty()) continue
                val normalized = JSONObject(rawObj.toString())
                normalized.put("id", id)
                normalized.put("time", time)
                normalized.put("enabled", rawObj.optBoolean("enabled", true))
                ids.add(id)
                editor.putString("reminder_$id", normalized.toString())
                scheduler.schedule(normalized)
            }
            editor.putString("all_ids", ids.joinToString(",")).apply()
            call.resolve(JSObject().put("scheduled", ids.size))
        } catch (e: Exception) {
            call.reject("Unable to schedule reminders: ${e.message ?: "unknown error"}", e)
        }
    }

    @PluginMethod
    fun getHistory(call: PluginCall) {
        try {
            val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
            val raw = prefs.getString("history_json", "[]") ?: "[]"
            val arr = JSONArray(raw)
            val out = JSArray()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val js = JSObject()
                js.put("id", obj.optString("id", ""))
                js.put("title", obj.optString("title", "Areesha reminder"))
                js.put("body", obj.optString("body", ""))
                js.put("at", obj.optLong("at", System.currentTimeMillis()))
                out.put(js)
            }
            call.resolve(JSObject().put("items", out))
        } catch (e: Exception) {
            call.reject("Unable to read notification history", e)
        }
    }

    private fun createChannel() {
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
    }

    private fun cancelAlarm(id: String) {
        try {
            val intent = Intent(context, ReminderReceiver::class.java).apply {
                action = "com.hasnain.areesha.REMINDER"
                putExtra("id", id)
            }
            val pi = PendingIntent.getBroadcast(
                context,
                id.hashCode(),
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            am.cancel(pi)
        } catch (_: Exception) {
        }
    }
}

class ReminderReceiver : android.content.BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        try {
            val id = intent.getStringExtra("id") ?: return
            val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
            val raw = prefs.getString("reminder_$id", null) ?: return
            val item = JSONObject(raw)
            if (!item.optBoolean("enabled", true)) return

            val nowCal = Calendar.getInstance()
            val dayIndex = intent.getIntExtra("dayIndex", nowCal.get(Calendar.DAY_OF_WEEK) - 1)
            val title = item.optString("title", "Areesha reminder")
            val body = ReminderScheduler.resolveBodyForDay(item, dayIndex)

            appendHistory(prefs, id, title, body, System.currentTimeMillis())

            val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val content = if (open != null) {
                PendingIntent.getActivity(
                    context,
                    id.hashCode() + 1,
                    open,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            } else {
                null
            }

            val smallIconRes = resolveSmallIcon(context)
            val builder = NotificationCompat.Builder(context, "areesha_reminders")
                .setSmallIcon(smallIconRes)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)

            if (content != null) {
                builder.setContentIntent(content)
            }
            if (!item.optBoolean("sound", true)) {
                builder.setSilent(true)
            }
            if (item.optBoolean("vibrate", true)) {
                builder.setVibrate(longArrayOf(0, 250, 120, 250))
            }

            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val notifId = ((id.hashCode() and 0x7fffffff) % 100000000) + 1000
            nm.notify(notifId, builder.build())

            ReminderScheduler(context).schedule(item)
        } catch (_: Exception) {
        }
    }

    private fun resolveSmallIcon(context: Context): Int {
        val appIcon = context.applicationInfo.icon
        if (appIcon != 0) return appIcon
        val mipmapId = context.resources.getIdentifier("ic_launcher", "mipmap", context.packageName)
        if (mipmapId != 0) return mipmapId
        return android.R.drawable.ic_dialog_info
    }

    private fun appendHistory(
        prefs: android.content.SharedPreferences,
        id: String,
        title: String,
        body: String,
        at: Long
    ) {
        val existing = try {
            JSONArray(prefs.getString("history_json", "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
        val entry = JSONObject()
        entry.put("id", id)
        entry.put("title", title)
        entry.put("body", body)
        entry.put("at", at)
        existing.put(entry)

        val trimmed = JSONArray()
        val start = if (existing.length() > 200) existing.length() - 200 else 0
        for (i in start until existing.length()) {
            trimmed.put(existing.get(i))
        }
        prefs.edit().putString("history_json", trimmed.toString()).apply()
    }
}

class ReminderScheduler(private val context: Context) {
    fun schedule(item: JSONObject) {
        try {
            if (!item.optBoolean("enabled", true)) return
            val parts = item.optString("time", "").split(":")
            if (parts.size != 2) return
            val hour = parts[0].trim().toIntOrNull() ?: return
            val minute = parts[1].trim().toIntOrNull() ?: return
            if (hour !in 0..23 || minute !in 0..59) return

            val days = item.optJSONArray("days") ?: JSONArray()
            val now = Calendar.getInstance()
            var target: Calendar? = null
            var targetDayIndex = 0

            for (offset in 0..7) {
                val c = Calendar.getInstance()
                c.add(Calendar.DAY_OF_YEAR, offset)
                c.set(Calendar.HOUR_OF_DAY, hour)
                c.set(Calendar.MINUTE, minute)
                c.set(Calendar.SECOND, 0)
                c.set(Calendar.MILLISECOND, 0)
                val day = c.get(Calendar.DAY_OF_WEEK) - 1
                var allowed = days.length() == 0
                for (j in 0 until days.length()) {
                    if (days.optInt(j, -1) == day) {
                        allowed = true
                        break
                    }
                }
                if (allowed && c.after(now)) {
                    target = c
                    targetDayIndex = day
                    break
                }
            }

            target?.let {
                val id = item.optString("id", "")
                if (id.isEmpty()) return
                val intent = Intent(context, ReminderReceiver::class.java).apply {
                    action = "com.hasnain.areesha.REMINDER"
                    putExtra("id", id)
                    putExtra("dayIndex", targetDayIndex)
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    id.hashCode(),
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, it.timeInMillis, pi)
                } else {
                    am.setExact(AlarmManager.RTC_WAKEUP, it.timeInMillis, pi)
                }
            }
        } catch (_: Exception) {
        }
    }

    companion object {
        fun resolveBodyForDay(item: JSONObject, dayIndex: Int): String {
            val idx = ((dayIndex % 7) + 7) % 7
            val weekdayMessages = item.optJSONArray("weekdayMessages")
            if (weekdayMessages != null && weekdayMessages.length() > 0) {
                val msg = weekdayMessages.optString(idx % weekdayMessages.length(), "").trim()
                if (msg.isNotEmpty()) return msg
            }
            val fallback = item.optString("body", "").trim()
            return if (fallback.isNotEmpty()) fallback else "It's time for your routine"
        }
    }
}
