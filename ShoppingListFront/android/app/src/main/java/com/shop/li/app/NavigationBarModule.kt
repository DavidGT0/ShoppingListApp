package com.shop.li.app

import android.os.Build
import androidx.core.view.WindowCompat
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Makes the system navigation bar buttons (3-button navigation) follow the theme chosen in the
 * app, not the phone's day/night setting: dark buttons in the light theme, light buttons in the
 * dark theme.
 *
 * Only the appearance flag is changed. No bar colour is set (the colour setters are deprecated
 * under edge-to-edge).
 */
class NavigationBarModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), LifecycleEventListener {

  // The last value requested from JS; null until JS asks for one.
  @Volatile private var requestedLight: Boolean? = null

  init {
    reactContext.addLifecycleEventListener(this)
  }

  override fun getName(): String = NAME

  @ReactMethod
  fun setNavigationBarLight(isLight: Boolean) {
    requestedLight = isLight
    applyRequested()
  }

  private fun applyRequested() {
    val isLight = requestedLight ?: return
    // Below API 29 React Native's edge-to-edge setup paints its own nav bar scrim from the phone's
    // day/night setting. Changing only the buttons there could put light buttons on a light scrim.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
    val activity = reactApplicationContext.currentActivity ?: return
    activity.runOnUiThread {
      if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
      val window = activity.window ?: return@runOnUiThread
      WindowCompat.getInsetsController(window, window.decorView)
          .isAppearanceLightNavigationBars = isLight
    }
  }

  // A recreated activity starts again from the phone's setting: re-apply the app's choice.
  override fun onHostResume() {
    applyRequested()
  }

  override fun onHostPause() {}

  override fun onHostDestroy() {}

  override fun invalidate() {
    reactApplicationContext.removeLifecycleEventListener(this)
    super.invalidate()
  }

  companion object {
    const val NAME = "NavigationBarAppearance"
  }
}
