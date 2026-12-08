package com.mostaqbalak.app

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import java.io.IOException
import java.util.Locale

class MainActivity : ComponentActivity(), TextToSpeech.OnInitListener {
    private lateinit var webView: WebView
    private var tts: TextToSpeech? = null
    private var ttsReady = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#0B0B14")
        window.navigationBarColor = Color.parseColor("#0B0B14")

        tts = TextToSpeech(this, this)

        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#0B0B14"))

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = true
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
                useWideViewPort = true
                loadWithOverviewMode = true
                setSupportZoom(false)
            }

            addJavascriptInterface(AndroidTtsBridge(), "AndroidTTS")
            webChromeClient = WebChromeClient()

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val uri = request?.url ?: return null
                    if (uri.host != "mostaqbalak.local") return null

                    var path = (uri.path ?: "/").trimStart('/')
                    if (path.isEmpty() || !path.contains('.')) {
                        path = "index.html"
                    }

                    val assetPath = "www/$path"
                    return try {
                        val stream = assets.open(assetPath)
                        WebResourceResponse(
                            mimeTypeFor(path),
                            "UTF-8",
                            200,
                            "OK",
                            mapOf("Access-Control-Allow-Origin" to "*"),
                            stream
                        )
                    } catch (_: IOException) {
                        try {
                            val fallback = assets.open("www/index.html")
                            WebResourceResponse("text/html", "UTF-8", fallback)
                        } catch (_: IOException) {
                            null
                        }
                    }
                }
            }
        }

        setContentView(webView)
        webView.loadUrl("https://mostaqbalak.local/index.html")

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        finish()
                    }
                }
            }
        )
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            ttsReady = true
            tts?.language = Locale.US
            tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {
                    val token = utteranceId?.substringAfter("tok_", "0")?.toIntOrNull() ?: return
                    runOnUiThread {
                        webView.evaluateJavascript("window.__onAndroidTtsStart && window.__onAndroidTtsStart($token);", null)
                    }
                }

                override fun onDone(utteranceId: String?) {
                    val token = utteranceId?.substringAfter("tok_", "0")?.toIntOrNull() ?: return
                    runOnUiThread {
                        webView.evaluateJavascript("window.__onAndroidTtsEnd && window.__onAndroidTtsEnd($token);", null)
                    }
                }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    val token = utteranceId?.substringAfter("tok_", "0")?.toIntOrNull() ?: return
                    runOnUiThread {
                        webView.evaluateJavascript("window.__onAndroidTtsEnd && window.__onAndroidTtsEnd($token);", null)
                    }
                }
            })
        }
    }

    inner class AndroidTtsBridge {
        @JavascriptInterface
        fun speak(payload: String, localeTag: String, rate: Float, volume: Float) {
            val parts = payload.split("||TOKEN||")
            val text = parts.firstOrNull().orEmpty()
            val token = parts.getOrNull(1)?.toIntOrNull() ?: 0
            if (!ttsReady || text.isBlank()) {
                runOnUiThread {
                    webView.evaluateJavascript("window.__onAndroidTtsEnd && window.__onAndroidTtsEnd($token);", null)
                }
                return
            }

            runOnUiThread {
                val loc = Locale.forLanguageTag(localeTag)
                val res = tts?.isLanguageAvailable(loc) ?: TextToSpeech.LANG_NOT_SUPPORTED
                if (res >= TextToSpeech.LANG_AVAILABLE) {
                    tts?.language = loc
                } else {
                    tts?.language = Locale.US
                }
                tts?.setSpeechRate(rate.coerceIn(0.55f, 1.4f))
                val params = Bundle().apply {
                    putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume.coerceIn(0f, 1f))
                }
                tts?.speak(text, TextToSpeech.QUEUE_FLUSH, params, "tok_$token")
            }
        }

        @JavascriptInterface
        fun stop() {
            runOnUiThread {
                tts?.stop()
            }
        }

        @JavascriptInterface
        fun isLanguageAvailable(localeTag: String): Boolean {
            if (!ttsReady) return false
            val loc = Locale.forLanguageTag(localeTag)
            val res = tts?.isLanguageAvailable(loc) ?: TextToSpeech.LANG_NOT_SUPPORTED
            return res >= TextToSpeech.LANG_AVAILABLE
        }
    }

    private fun mimeTypeFor(path: String): String {
        val ext = path.substringAfterLast('.', "").lowercase(Locale.ROOT)
        return when (ext) {
            "html", "htm" -> "text/html"
            "js", "mjs" -> "application/javascript"
            "css" -> "text/css"
            "json" -> "application/json"
            "svg" -> "image/svg+xml"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "webp" -> "image/webp"
            "woff2" -> "font/woff2"
            "woff" -> "font/woff"
            "txt" -> "text/plain"
            else -> "application/octet-stream"
        }
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        webView.destroy()
        super.onDestroy()
    }
}
