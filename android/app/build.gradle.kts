plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

// CI tests the app on an x86_64 emulator.
val abi = providers.gradleProperty("hilal.abi").getOrElse("arm64-v8a")

fun environment(name: String) = System.getenv(name).orEmpty()

// Without it, the release build gets the debug key.
val keystorePassword = environment("KEYSTORE_PASSWORD")

android {
    namespace = "com.vastsea.hilal"
    compileSdk { version = release(37) { minorApiLevel = 2 } }

    defaultConfig {
        applicationId = "com.vastsea.hilal"
        minSdk = 26
        targetSdk = 36
        // CI passes these from the release tag; local builds use the defaults.
        versionCode = providers.gradleProperty("hilal.versionCode").getOrElse("20301").toInt()
        versionName = providers.gradleProperty("hilal.versionName").getOrElse("2.3.1")

        ndk {
            abiFilters.add(abi)
        }
    }

    signingConfigs {
        if (keystorePassword.isNotEmpty()) create("release") {
            storeFile = file("hilal-upload-key.jks")
            storePassword = keystorePassword
            keyAlias = environment("KEY_ALIAS").ifEmpty { "hilal-upload" }
            keyPassword = environment("KEY_PASSWORD").ifEmpty { keystorePassword }
        }
    }

    // The unit tests test what is released, so that a build compiles only that.
    testBuildType = "release"

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
    }
}

// AGP 9 compiles Kotlin itself; the kotlin-android plugin is no longer applied.
kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        optIn.addAll(
            "androidx.compose.material3.ExperimentalMaterial3Api",
            "androidx.compose.material3.ExperimentalMaterial3ExpressiveApi",
        )
    }
}

ksp {
    arg("room.schemaLocation", "$projectDir/schemas")
}

dependencies {
    implementation("androidx.core:core-ktx:1.19.1")
    implementation("androidx.core:core-splashscreen:1.2.0")
    implementation("androidx.activity:activity-compose:1.13.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.0")

    val compose = "1.13.0"
    implementation("androidx.compose.ui:ui:$compose")
    implementation("androidx.compose.foundation:foundation:$compose")
    implementation("androidx.compose.animation:animation:$compose")
    implementation("androidx.compose.material3:material3:1.5.0")
    implementation("androidx.compose.material:material-icons-extended:1.7.8")
    implementation("io.github.kyant0:backdrop:2.0.2")

    val room = "2.8.5"
    implementation("androidx.room:room-ktx:$room")
    ksp("androidx.room:room-compiler:$room")

    constraints {
        implementation("androidx.navigationevent:navigationevent:1.2.0") {
            because("older ones crash when something closes while the user swipes back")
        }
    }

    implementation("org.mozilla.geckoview:geckoview-omni-$abi:162.0.20261218144139")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
