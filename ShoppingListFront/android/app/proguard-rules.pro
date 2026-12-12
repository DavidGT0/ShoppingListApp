# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# react-native-linear-gradient ships no consumer ProGuard rules: keep its view manager,
# package and view (BVLinearGradient), whose @ReactProp setters are looked up at runtime.
-keep class com.BV.LinearGradient.** { *; }
