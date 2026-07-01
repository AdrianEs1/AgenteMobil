package com.agentemobil

import android.content.Intent
import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.net.URLEncoder

class BrowserModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val context = reactContext

    override fun getName(): String = "BrowserModule"

    @ReactMethod
    fun open(query: String?, url: String?, promise: Promise) {
        try {
            val intent = Intent(Intent.ACTION_VIEW).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }

            if (!url.isNullOrEmpty()) {
                // Si pasaron una URL directa, nos aseguramos de que lleve el protocolo
                var finalUrl = url
                if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
                    finalUrl = "https://$finalUrl"
                }
                intent.data = Uri.parse(finalUrl)
            } else if (!query.isNullOrEmpty()) {
                // Si pasaron una búsqueda, estructuramos la URL de Google Search
                val encodedQuery = URLEncoder.encode(query, "UTF-8")
                intent.data = Uri.parse("https://www.google.com/search?q=$encodedQuery")
            } else {
                promise.reject("ERROR_BROWSER_ARGS", "Se requiere al menos una URL o un término de búsqueda.")
                return
            }

            // Lanzamos la actividad en el hilo principal de Android
            context.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_OPEN_BROWSER", e.message, e)
        }
    }
}