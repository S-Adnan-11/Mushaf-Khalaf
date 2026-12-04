package org.mushafkhalaf.glyphs

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PaintFlagsDrawFilter
import android.graphics.drawable.BitmapDrawable
import com.caverock.androidsvg.SVG
import expo.modules.image.Image
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext

class GlyphRendererModule : Module() {
  private val renderSlot = Semaphore(1)

  override fun definition() = ModuleDefinition {
    Name("KhalafGlyphRenderer")

    AsyncFunction("renderAsync") Coroutine { document: String, width: Int, height: Int ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      require(width in 1..4094 && height in 1..4094 && width.toLong() * height <= 8 * 1024 * 1024) {
        "Reading surface exceeds the pixel budget"
      }
      val bitmap = withContext(Dispatchers.Default) {
        renderSlot.withPermit {
          val svg = SVG.getFromString(document)
          svg.documentWidth = width.toFloat()
          svg.documentHeight = height.toFloat()
          val surface = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
          surface.density = Bitmap.DENSITY_NONE
          try {
            val canvas = Canvas(surface)
            canvas.drawFilter = PaintFlagsDrawFilter(0, Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
            svg.renderToCanvas(canvas)
            surface
          } catch (error: Exception) {
            surface.recycle()
            throw error
          }
        }
      }
      Image(BitmapDrawable(context.resources, bitmap))
    }
  }
}
