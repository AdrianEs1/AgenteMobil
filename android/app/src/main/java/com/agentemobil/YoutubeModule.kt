package com.agentemobil

import android.content.Intent
import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.net.URLEncoder

class YouTubeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val context = reactContext

    override fun getName(): String = "YouTubeModule"

    @ReactMethod
    fun openYouTube(action: String, query: String, promise: Promise) {
        try {
            if (query.isNullOrEmpty()) {
                promise.reject("ERROR_YOUTUBE_ARGS", "La consulta no puede estar vacía.")
                return
            }

            val encodedQuery = URLEncoder.encode(query, "UTF-8")

            val appUri: Uri
            val webUri: Uri

            when (action) {
                "REPRODUCIR" -> {
                    // query aquí ya es el videoId directo desde el Worker
                    appUri = Uri.parse("https://www.youtube.com/watch?v=$query")
                    webUri = Uri.parse("https://www.youtube.com/watch?v=$query")
                }
                "ABRIR_CANAL" -> {
                    appUri = Uri.parse("https://www.youtube.com/@$encodedQuery")
                    webUri = Uri.parse("https://www.youtube.com/@$encodedQuery")
                }
                else -> {
                    // BUSCAR por defecto
                    appUri = Uri.parse("https://www.youtube.com/results?search_query=$encodedQuery")
                    webUri = Uri.parse("https://www.youtube.com/results?search_query=$encodedQuery")
                }
            }

            val intent = Intent(Intent.ACTION_VIEW, appUri).apply {
                setPackage("com.google.android.youtube")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }

            if (intent.resolveActivity(context.packageManager) != null) {
                context.startActivity(intent)
            } else {
                val fallbackIntent = Intent(Intent.ACTION_VIEW, webUri).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallbackIntent)
            }

            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_OPEN_YOUTUBE", e.message, e)
        }
    }
}