package com.agentemobil
import android.content.ContentUris
import android.media.MediaPlayer
import android.net.Uri
import android.provider.MediaStore
import android.view.KeyEvent
import android.media.AudioManager
import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments


class MusicModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var mediaPlayer: MediaPlayer? = null
    private val context = reactContext

    override fun getName(): String = "MusicModule"

    // Lista todas las canciones del dispositivo
    @ReactMethod
    fun listSongs(query: String?, promise: Promise) {
        try {
            val songs: WritableArray = Arguments.createArray()

            val projection = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.ARTIST,
                MediaStore.Audio.Media.DURATION
            )

            val selection = if (!query.isNullOrEmpty()) {
                "${MediaStore.Audio.Media.TITLE} LIKE ?"
            } else null

            val selectionArgs = if (!query.isNullOrEmpty()) {
                arrayOf("%$query%")
            } else null

            val cursor = context.contentResolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection,
                selection,
                selectionArgs,
                "${MediaStore.Audio.Media.TITLE} ASC"
            )

            cursor?.use {
                val idCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val titleCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                val artistCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                val durationCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)

                while (it.moveToNext()) {
                    val song: WritableMap = Arguments.createMap()
                    song.putString("id", it.getLong(idCol).toString())
                    song.putString("title", it.getString(titleCol) ?: "Desconocido")
                    song.putString("artist", it.getString(artistCol) ?: "Desconocido")
                    song.putDouble("duration", it.getLong(durationCol).toDouble())
                    songs.pushMap(song)
                }
            }

            promise.resolve(songs)
        } catch (e: Exception) {
            promise.reject("ERROR_LIST_SONGS", e.message, e)
        }
    }

    // Reproduce una canción por su ID
    @ReactMethod
    fun play(songId: String, promise: Promise) {
        try {
            stopInternal()

            val uri: Uri = ContentUris.withAppendedId(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                songId.toLong()
            )

            mediaPlayer = MediaPlayer().apply {
                setDataSource(context, uri)
                prepare()
                start()
            }

            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_PLAY", e.message, e)
        }
    }

    @ReactMethod
    fun pause(promise: Promise) {
        try {
            // 1. Pausa tu reproductor interno (lo que ya hace)
            mediaPlayer?.pause()

            // 2. 💡 PARCHE GLOBAL: Le dice a Android que pause CUALQUIER música de fondo (YouTube, Spotify, etc.)
            val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val eventDown = KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_MEDIA_PAUSE)
            val eventUp = KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_MEDIA_PAUSE)
            
            audioManager.dispatchMediaKeyEvent(eventDown)
            audioManager.dispatchMediaKeyEvent(eventUp)

            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_PAUSE", e.message, e)
        }
    }

    @ReactMethod
    fun resume(promise: Promise) {
        try {
            // 1. Reanuda tu reproductor interno
            mediaPlayer?.start()
            // 2. Mismo parche global que pause pero con PLAY
            val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val eventDown = KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_MEDIA_PLAY)
            val eventUp = KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_MEDIA_PLAY)

            audioManager.dispatchMediaKeyEvent(eventDown)
            audioManager.dispatchMediaKeyEvent(eventUp)
            
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_RESUME", e.message, e)
        }
    }

    @ReactMethod
    fun stop(promise: Promise) {
        try {
            stopInternal()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_STOP", e.message, e)
        }
    }

    private fun stopInternal() {
        mediaPlayer?.apply {
            if (isPlaying) stop()
            release()
        }
        mediaPlayer = null
    }

    @ReactMethod
    fun isPlaying(promise: Promise) {
        promise.resolve(mediaPlayer?.isPlaying ?: false)
    }
}