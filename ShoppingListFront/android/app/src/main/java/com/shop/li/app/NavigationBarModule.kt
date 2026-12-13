package com.shop.li.app

import android.graphics.Color
import android.os.Build
import android.view.Window
import androidx.core.view.WindowCompat
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.interfaces.ExtraWindowEventListener

/**
 * Makes the system navigation bar (3-button navigation) follow the theme chosen in the app, not
 * the phone's day/night setting: dark buttons in the light theme, light buttons in the dark theme.
 *
 * The bar also gets an opaque colour (the tab bar colour behind the main screens, the sheet colour
 * behind pop-up sheets). Some phones (MIUI on Xiaomi) ignore the dark-buttons request while the bar
 * is transparent, which is React Native's edge-to-edge default. On Android 15+ the system keeps
 * the bar transparent for apps targeting API 35+, and the button request alone is used.
 *
 * React Native Modals are separate windows (dialogs) with their own navigation bar; they are styled
 * too, through React Native's extra-window events.
 */
class NavigationBarModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), LifecycleEventListener, ExtraWindowEventListener {

  private data class Appearance(val isLight: Boolean, val barColor: Int, val sheetColor: Int)

  // The last value requested from JS; null until JS asks for one.
  @Volatile private var requested: Appearance? = null

  // Open Modal windows. Touched only on the UI thread.
  private val extraWindows = mutableSetOf<Window>()

  init {
    reactContext.addLifecycleEventListener(this)
    reactContext.addExtraWindowEventListener(this)
  }

  override fun getName(): String = NAME

  @ReactMethod
  fun setNavigationBarTheme(isLight: Boolean, barColor: String, sheetColor: String) {
    requested =
        try {
          Appearance(isLight, opaque(barColor), opaque(sheetColor))
        } catch (e: IllegalArgumentException) {
          return
        }
    val activity = reactApplicationContext.currentActivity ?: return
    activity.runOnUiThread { applyToAll() }
  }

  private fun opaque(color: String): Int = Color.parseColor(color) or 0xFF000000.toInt()

  // UI thread only.
  private fun applyToAll() {
    val appearance = requested ?: return
    reactApplicationContext.currentActivity?.let { activity ->
      if (!activity.isFinishing && !activity.isDestroyed) {
        activity.window?.let { apply(it, appearance.isLight, appearance.barColor) }
      }
    }
    extraWindows.forEach { apply(it, appearance.isLight, appearance.sheetColor) }
  }

  @Suppress("DEPRECATION")
  private fun apply(window: Window, isLight: Boolean, color: Int) {
    // Dark navigation buttons exist only from API 26.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    window.navigationBarColor = color
    WindowCompat.getInsetsController(window, window.decorView)
        .isAppearanceLightNavigationBars = isLight
  }

  // Called on the UI thread, after React Native finished setting up the Modal's window.
  override fun onExtraWindowCreate(window: Window) {
    extraWindows.add(window)
    requested?.let { apply(window, it.isLight, it.sheetColor) }
  }

  override fun onExtraWindowDestroy(window: Window) {
    extraWindows.remove(window)
  }

  // A recreated activity starts again from React Native's defaults: re-apply the app's choice.
  override fun onHostResume() {
    applyToAll()
  }

  override fun onHostPause() {}

  override fun onHostDestroy() {}

  override fun invalidate() {
    reactApplicationContext.removeLifecycleEventListener(this)
    reactApplicationContext.removeExtraWindowEventListener(this)
    extraWindows.clear()
    super.invalidate()
  }

  companion object {
    const val NAME = "NavigationBarAppearance"
  }
}
