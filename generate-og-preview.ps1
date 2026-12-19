Add-Type -AssemblyName System.Drawing

$width = 1200
$height = 630
$canvas = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($canvas)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$bounds = [System.Drawing.Rectangle]::new(0, 0, $width, $height)
$background = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
  $bounds,
  [System.Drawing.Color]::FromArgb(255, 255, 251, 239),
  [System.Drawing.Color]::FromArgb(255, 245, 229, 188),
  90
)
$graphics.FillRectangle($background, $bounds)

# Marco cálido
$outerPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(210, 199, 157, 79), 4)
$innerPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(125, 199, 157, 79), 1.5)
$graphics.DrawRectangle($outerPen, 18, 18, $width - 36, $height - 36)
$graphics.DrawRectangle($innerPen, 31, 31, $width - 62, $height - 62)

# Ilustración entregada por el usuario: queda visible en los bordes y la parte inferior.
$referencePath = Join-Path $PSScriptRoot 'assets/images/characters/yyk.png'
$reference = [System.Drawing.Image]::FromFile($referencePath)
$graphics.DrawImage($reference, [System.Drawing.Rectangle]::new(285, 0, 630, 630))

# Panel central para que el título se lea bien en la miniatura de redes.
$panel = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(232, 255, 251, 239))
$panelEdge = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(225, 211, 170, 91), 2)
$panelRect = [System.Drawing.Rectangle]::new(155, 211, 890, 205)
$graphics.FillRectangle($panel, $panelRect)
$graphics.DrawRectangle($panelEdge, $panelRect)

$titleBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 91, 62, 43))
$accentBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 182, 132, 42))
$titleFont = [System.Drawing.Font]::new('Georgia', 43, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$nameFont = [System.Drawing.Font]::new('Georgia', 60, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$center = [System.Drawing.StringFormat]::new()
$center.Alignment = [System.Drawing.StringAlignment]::Center
$center.LineAlignment = [System.Drawing.StringAlignment]::Center
$graphics.DrawString('BABY SHOWER', $titleFont, $titleBrush, [System.Drawing.RectangleF]::new(180, 235, 840, 58), $center)
$graphics.FillRectangle($accentBrush, 500, 304, 200, 3)
$graphics.DrawString('BABY ALONSO', $nameFont, $titleBrush, [System.Drawing.RectangleF]::new(180, 316, 840, 76), $center)

$outputPath = Join-Path $PSScriptRoot 'assets/images/og-baby-alonso.png'
$canvas.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)

foreach ($resource in @($background, $outerPen, $innerPen, $reference, $panel, $panelEdge, $titleBrush, $accentBrush, $titleFont, $nameFont, $center, $graphics, $canvas)) {
  if ($resource) { $resource.Dispose() }
}

Write-Output "Creada la imagen Open Graph: $outputPath"
