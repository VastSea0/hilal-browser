plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

// CI tests the app on an x86_64 emulator.
val abi = providers.gradleProperty("hilal.abi").getOrElse("arm64-v8a")

android {
    namespace = "com.vastsea.hilal"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.vastsea.hilal"
        minSdk = 26
        targetSdk = 36
        // CI passes these from the release tag; local builds use the defaults.
        versionCode = providers.gradleProperty("hilal.versionCode").orNull?.toInt() ?: 20301
        versionName = providers.gradleProperty("hilal.versionName").orNull ?: "2.3.1"

        ndk {
            abiFilters.add(abi)
        }
    }

    signingConfigs {
        create("release") {
            val uploadKeystore = file("hilal-upload-key.jks")
            val storePass = System.getenv("KEYSTORE_PASSWORD")
            if (uploadKeystore.exists() && storePass != null) {
                storeFile = uploadKeystore
                storePassword = storePass
                keyAlias = System.getenv("KEY_ALIAS") ?: "hilal-upload"
                keyPassword = System.getenv("KEY_PASSWORD") ?: storePass
            } else {
                val debugConfig = getByName("debug")
                storeFile = debugConfig.storeFile
                storePassword = debugConfig.storePassword
                keyAlias = debugConfig.keyAlias
                keyPassword = debugConfig.keyPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.getByName("release")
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

// Both variants export the same Room schema when assembled in one Gradle run.
tasks.matching { it.name == "kspReleaseKotlin" }.configureEach {
    mustRunAfter("kspDebugKotlin")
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

    implementation("org.mozilla.geckoview:geckoview-omni-$abi:153.0.20260810162159")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
