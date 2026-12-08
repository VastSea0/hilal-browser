# GeckoView reflects into its own classes and ships no consumer rules for all of them.
-keep class org.mozilla.geckoview.** { *; }
-keep class org.mozilla.gecko.** { *; }
-dontwarn org.mozilla.**

# GeckoView's DebugConfig.fromFile() parses geckoview-config.yaml with SnakeYAML.
# Keep SnakeYAML intact so TypeDescription.<clinit> (which reads getPackage().getName())
# and reflective YAML deserialization never break under R8 repackaging/shrinking.
-keep class org.yaml.snakeyaml.** { *; }
-dontwarn org.yaml.snakeyaml.**

# SnakeYAML references java.beans, which Android does not ship; those paths are unused.
-dontwarn java.beans.**
