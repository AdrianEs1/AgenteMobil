package com.agentemobil

import android.content.Intent
import android.net.Uri
import android.provider.ContactsContract
import com.facebook.react.bridge.*
import android.content.pm.PackageManager
import androidx.core.content.ContextCompat

class PhoneModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val context = reactContext

    override fun getName(): String = "PhoneModule"
    
    //Permite crear contactos con nombre y número
    @ReactMethod
    fun createContact(name: String, number: String, promise: Promise) {
        try {
            val intent = Intent(ContactsContract.Intents.Insert.ACTION).apply {
                type = ContactsContract.RawContacts.CONTENT_TYPE
                putExtra(ContactsContract.Intents.Insert.NAME, name)
                putExtra(ContactsContract.Intents.Insert.PHONE, number)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR_CREATE_CONTACT", e.message, e)
        }
    }

    // Busca contactos por nombre en la agenda de Android
    @ReactMethod
    fun searchContact(queryName: String, promise: Promise) {
        val contactsArray = Arguments.createArray()
        try {
            val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
            val projection = arrayOf(
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                ContactsContract.CommonDataKinds.Phone.NUMBER
            )
            
            val selection = "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ?"
            val selectionArgs = arrayOf("%$queryName%")

            val cursor = context.contentResolver.query(uri, projection, selection, selectionArgs, null)

            cursor?.use {
                val nameIndex = it.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
                val numberIndex = it.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.NUMBER)

                while (it.moveToNext()) {
                    val contactMap = Arguments.createMap()
                    contactMap.putString("name", it.getString(nameIndex))
                    contactMap.putString("number", it.getString(numberIndex))
                    contactsArray.pushMap(contactMap)
                }
            }
            promise.resolve(contactsArray)
        } catch (e: Exception) {
            promise.reject("ERROR_SEARCH_CONTACT", e.message, e)
        }
    }

    // Realiza la llamada telefónica
    @ReactMethod
    fun makeCall(name: String?, number: String?, promise: Promise) {
        try {
            var finalNumber = number

            // Si no pasaron número pero sí un nombre, intentamos buscarlo rápido en la agenda
            if (finalNumber.isNullOrEmpty() && !name.isNullOrEmpty()) {
                finalNumber = fetchNumberByName(name)
            }

            if (finalNumber.isNullOrEmpty()) {
                promise.resolve(false)
                return
            }

            // Usamos ACTION_CALL para llamadas directas manos libres (Requiere permiso CALL_PHONE)
            val intent = Intent(Intent.ACTION_CALL).apply {
                data = Uri.parse("tel:$finalNumber")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }

            // Validamos que el permiso esté concedido antes de lanzar el Intent
            if (ContextCompat.checkSelfPermission(context, android.Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED) {
                context.startActivity(intent)
                promise.resolve(true)
            } else {
                // Fallback: Si no hay permiso directo, abre el marcador con el número puesto (ACTION_DIAL)
                val dialIntent = Intent(Intent.ACTION_DIAL).apply {
                    data = Uri.parse("tel:$finalNumber")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(dialIntent)
                promise.resolve(true)
            }
        } catch (e: Exception) {
            promise.reject("ERROR_MAKE_CALL", e.message, e)
        }
    }

    private fun fetchNumberByName(targetName: String): String? {
        val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
        val projection = arrayOf(ContactsContract.CommonDataKinds.Phone.NUMBER)
        val selection = "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ?"
        val selectionArgs = arrayOf("%$targetName%")  // % para búsqueda parcial

        context.contentResolver.query(uri, projection, selection, selectionArgs, null)?.use {
            if (it.moveToFirst()) {
                return it.getString(it.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.NUMBER))
            }
        }
        return null
    }
}