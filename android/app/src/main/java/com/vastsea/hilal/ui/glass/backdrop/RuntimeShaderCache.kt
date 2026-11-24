/*
 * Vendored from Kyant0/backdrop v2.0.0 (io.github.kyant0:backdrop)
 * https://github.com/Kyant0/backdrop — Copyright 2025 Kyant0, Apache License 2.0
 *
 * Vendored so the library ships as source with this app (binary AARs compiled
 * against older Compose broke at runtime) and to add a backdrop resolution
 * scale for cheaper effect rendering. KMP expect/actual declarations were
 * merged into this single Android source set. Package renamed accordingly.
 */
package com.vastsea.hilal.ui.glass.backdrop

import org.intellij.lang.annotations.Language

sealed interface RuntimeShaderCache {

    fun obtainRuntimeShader(key: String, @Language("AGSL") string: String): RuntimeShader
}

internal class RuntimeShaderCacheImpl : RuntimeShaderCache {

    private val runtimeShaders = mutableMapOf<String, RuntimeShader>()

    override fun obtainRuntimeShader(key: String, string: String): RuntimeShader {
        return runtimeShaders.getOrPut(key) {
            acquirePooledShader(key) ?: RuntimeShader(string)
        }
    }

    fun clear() {
        if (runtimeShaders.isNotEmpty()) {
            runtimeShaders.forEach { (key, shader) -> releasePooledShader(key, shader) }
            runtimeShaders.clear()
        }
    }

    private companion object {
        const val MAX_POOL_PER_KEY = 16
        val shaderPool = HashMap<String, ArrayDeque<RuntimeShader>>()

        @Synchronized
        fun acquirePooledShader(key: String): RuntimeShader? {
            return shaderPool[key]?.removeLastOrNull()
        }

        @Synchronized
        fun releasePooledShader(key: String, shader: RuntimeShader) {
            val queue = shaderPool.getOrPut(key) { ArrayDeque() }
            if (queue.size < MAX_POOL_PER_KEY) {
                queue.addLast(shader)
            }
        }
    }
}
