package com.agentemobil // ⚠️ CAMBIA esto por el package real de tu app (el mismo de tu MainApplication)

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File

class ApkInstallerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ApkInstaller"

    /**
     * Revisa si la app tiene permiso para instalar APKs (Android 8+).
     * Si no lo tiene, devuelve false para que el JS le pida al usuario
     * que active "instalar desde esta fuente".
     */
    @ReactMethod
    fun canRequestPackageInstalls(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                promise.resolve(reactApplicationContext.packageManager.canRequestPackageInstalls())
            } else {
                // En Android < 8 el permiso es global y se asume concedido
                promise.resolve(true)
            }
        } catch (e: Exception) {
            promise.reject("ERROR_CHECK_PERMISSION", e)
        }
    }

    /**
     * Abre la pantalla del sistema donde el usuario activa el permiso
     * "Instalar apps desconocidas" para tu app.
     */
    @ReactMethod
    fun openInstallPermissionSettings(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES)
                intent.data = Uri.parse("package:" + reactApplicationContext.packageName)
                intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
                reactApplicationContext.startActivity(intent)
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_OPEN_SETTINGS", e)
        }
    }

    /**
     * Lanza el instalador del sistema con el APK ya descargado.
     * filePath debe ser una ruta absoluta en almacenamiento de la app
     * (la misma carpeta donde lo descargaste con react-native-fs).
     */
    @ReactMethod
    fun installApk(filePath: String, promise: Promise) {
        try {
            val file = File(filePath)
            if (!file.exists()) {
                promise.reject("FILE_NOT_FOUND", "No se encontró el APK en: $filePath")
                return
            }

            val authority = "${reactApplicationContext.packageName}.fileprovider"
            val apkUri: Uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                FileProvider.getUriForFile(reactApplicationContext, authority, file)
            } else {
                Uri.fromFile(file)
            }

            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(apkUri, "application/vnd.android.package-archive")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
            }

            reactApplicationContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_INSTALL", e)
        }
    }
}