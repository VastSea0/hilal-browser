# GeckoView finds many of its own classes by name.
-keep class org.mozilla.geckoview.** { *; }
-keep class org.mozilla.gecko.** { *; }
-dontwarn org.mozilla.**

# So does SnakeYAML, which reads geckoview-config.yaml. Android has no java.beans; that part is not used.
-keep class org.yaml.snakeyaml.** { *; }
-dontwarn java.beans.**
