package com.hasnain.areesha

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import com.getcapacitor.*
import com.getcapacitor.annotation.CapacitorPlugin
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

@CapacitorPlugin(name = "NativeReminders")
class ReminderPlugin : Plugin() {
    @PluginMethod
    fun requestPermissions(call: PluginCall) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 33 && !nm.areNotificationsEnabled()) {
            call.resolve(JSObject().put("granted", false))
            return
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            if (!am.canScheduleExactAlarms()) {
                val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${context.packageName}"))
                activity.startActivity(intent)
                call.resolve(JSObject().put("granted", false).put("exactAlarmSettingsOpened", true))
                return
            }
        }
        call.resolve(JSObject().put("granted", nm.areNotificationsEnabled()))
    }

    @PluginMethod
    fun replaceAll(call: PluginCall) {
        try {
            val reminders = call.getArray("reminders") ?: JSONArray()
            val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
            val editor = prefs.edit()
            val old = prefs.getString("all_ids", "") ?: ""
            old.split(",").filter { it.isNotBlank() }.forEach { cancelAlarm(it) }
            val ids = mutableListOf<String>()
            for (i in 0 until reminders.length()) {
                val item = reminders.getJSONObject(i)
                val id = item.getString("id")
                ids.add(id)
                editor.putString("reminder_$id", item.toString())
                scheduleNext(item)
            }
            editor.putString("all_ids", ids.joinToString(",")).apply()
            createChannel()
            call.resolve(JSObject().put("scheduled", ids.size))
        } catch (e: Exception) {
            call.reject("Unable to schedule reminders", e)
        }
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            val channel = NotificationChannel("areesha_reminders", "Areesha reminders", NotificationManager.IMPORTANCE_HIGH)
            channel.description = "Daily reminders from Areesha"
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)
        }
    }

    private fun scheduleNext(item: JSONObject) {
        val id = item.getString("id")
        val time = item.getString("time").split(":")
        val hour = time[0].toInt()
        val minute = time[1].toInt()
        val days = item.optJSONArray("days") ?: JSONArray()
        val now = Calendar.getInstance()
        var target: Calendar? = null
        for (offset in 0..7) {
            val c = Calendar.getInstance()
            c.add(Calendar.DAY_OF_YEAR, offset)
            c.set(Calendar.HOUR_OF_DAY, hour)
            c.set(Calendar.MINUTE, minute)
            c.set(Calendar.SECOND, 0)
            c.set(Calendar.MILLISECOND, 0)
            val day = c.get(Calendar.DAY_OF_WEEK) - 1
            var allowed = days.length() == 0
            for (j in 0 until days.length()) if (days.optInt(j, -1) == day) allowed = true
            if (allowed && c.after(now)) { target = c; break }
        }
        target?.let {
            val intent = Intent(context, ReminderReceiver::class.java).apply {
                action = "com.hasnain.areesha.REMINDER"
                putExtra("id", id)
            }
            val pi = PendingIntent.getBroadcast(context, id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, it.timeInMillis, pi)
            else am.setExact(AlarmManager.RTC_WAKEUP, it.timeInMillis, pi)
        }
    }

    private fun cancelAlarm(id: String) {
        val intent = Intent(context, ReminderReceiver::class.java).apply { action = "com.hasnain.areesha.REMINDER" }
        val pi = PendingIntent.getBroadcast(context, id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        (context.getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(pi)
    }
}

class ReminderReceiver : android.content.BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.getStringExtra("id") ?: return
        val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
        val raw = prefs.getString("reminder_$id", null) ?: return
        val item = JSONObject(raw)
        val title = item.optString("title", "Areesha reminder")
        val body = item.optString("body", "It's time for your routine")
        val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val content = PendingIntent.getActivity(context, id.hashCode()+1, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val builder = NotificationCompat.Builder(context, "areesha_reminders")
            .setSmallIcon(context.applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(content)
        if (!item.optBoolean("sound", true)) builder.setSilent(true)
        if (item.optBoolean("vibrate", true)) builder.setVibrate(longArrayOf(0, 250, 120, 250))
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(id.hashCode(), builder.build())
        // Schedule the next selected weekday occurrence.
        val plugin = ReminderScheduler(context)
        plugin.schedule(item)
    }
}

class ReminderScheduler(private val context: Context) {
    fun schedule(item: JSONObject) {
        val time = item.optString("time").split(":")
        if (time.size != 2) return
        val hour = time[0].toIntOrNull() ?: return
        val minute = time[1].toIntOrNull() ?: return
        val days = item.optJSONArray("days") ?: JSONArray()
        val now = Calendar.getInstance()
        var target: Calendar? = null
        for (offset in 0..7) {
            val c = Calendar.getInstance()
            c.add(Calendar.DAY_OF_YEAR, offset)
            c.set(Calendar.HOUR_OF_DAY, hour); c.set(Calendar.MINUTE, minute); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0)
            val day = c.get(Calendar.DAY_OF_WEEK)-1
            var allowed = days.length()==0
            for (j in 0 until days.length()) if(days.optInt(j,-1)==day) allowed=true
            if(allowed && c.after(now)){target=c;break}
        }
        target?.let {
            val id=item.optString("id")
            val i=Intent(context, ReminderReceiver::class.java).apply { action="com.hasnain.areesha.REMINDER";putExtra("id",id) }
            val pi=PendingIntent.getBroadcast(context,id.hashCode(),i,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val am=context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            if(Build.VERSION.SDK_INT>=23)am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,it.timeInMillis,pi) else am.setExact(AlarmManager.RTC_WAKEUP,it.timeInMillis,pi)
        }
    }
}
