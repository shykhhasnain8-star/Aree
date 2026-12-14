package com.hasnain.areesha

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(ReminderPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
