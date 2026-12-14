package com.hasnain.areesha

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import org.json.JSONObject

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val prefs = context.getSharedPreferences("areesha_reminders", Context.MODE_PRIVATE)
        val ids = prefs.getString("all_ids", "") ?: return
        val scheduler = ReminderScheduler(context)
        ids.split(",").filter { it.isNotBlank() }.forEach { id ->
            val raw = prefs.getString("reminder_$id", null) ?: return@forEach
            scheduler.schedule(JSONObject(raw))
        }
    }
}
