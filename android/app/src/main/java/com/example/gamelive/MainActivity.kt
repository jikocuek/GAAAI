package com.example.gamelive

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import androidx.webkit.WebViewAssetLoader

class MainActivity : Activity() {
    private lateinit var web: WebView
    private var started = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        web = WebView(this)
        setContentView(web)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW // izinkan ws:// ke server lokal
        }
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
        }
        hideBars()
        askServer()
    }

    @Suppress("DEPRECATION")
    private fun hideBars() {
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_FULLSCREEN or
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
    }

    private fun askServer() {
        val prefs = getSharedPreferences("game", MODE_PRIVATE)
        val input = EditText(this).apply {
            hint = "ws://192.168.1.5:3000 (kosong = demo)"
            setText(prefs.getString("ws", ""))
        }
        AlertDialog.Builder(this)
            .setTitle("Server TikTok LIVE")
            .setMessage("Alamat server game (npm start di laptop). Kosongkan untuk mode demo.")
            .setView(input)
            .setPositiveButton("Mulai") { _, _ ->
                val v = input.text.toString().trim()
                prefs.edit().putString("ws", v).apply()
                load(v)
            }
            .setNeutralButton("Demo") { _, _ -> prefs.edit().remove("ws").apply(); load("") }
            .setCancelable(started)
            .show()
    }

    private fun load(ws: String) {
        started = true
        val q = if (ws.isBlank()) "?demo" else "?ws=" + Uri.encode(ws)
        web.loadUrl("https://appassets.androidplatform.net/assets/www/index.html$q")
        hideBars()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() = askServer() // tombol kembali = ganti server
}
