package com.vastsea.hilal.gecko

import kotlinx.coroutines.suspendCancellableCoroutine
import org.mozilla.geckoview.GeckoResult
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

suspend fun <T> GeckoResult<T>.await(): T? = suspendCancellableCoroutine { continuation ->
    accept(continuation::resume) { continuation.resumeWithException(it ?: IllegalStateException("Gecko gave no reason")) }
}
