package com.shop.li.app

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/**
 * Registers [NavigationBarModule]. It is a legacy (non-Turbo) module, so under the new
 * architecture React Native serves it through the TurboModule interop layer, and JS reaches it as
 * NativeModules.NavigationBarAppearance.
 */
class NavigationBarPackage : BaseReactPackage() {

  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      when (name) {
        NavigationBarModule.NAME -> NavigationBarModule(reactContext)
        else -> null
      }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider = ReactModuleInfoProvider {
    mapOf(
        NavigationBarModule.NAME to
            ReactModuleInfo(
                NavigationBarModule.NAME,
                NavigationBarModule::class.java.name,
                false, // canOverrideExistingModule
                false, // needsEagerInit
                false, // isCxxModule
                false, // isTurboModule
            ),
    )
  }
}
