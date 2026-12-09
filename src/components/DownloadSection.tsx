import { QRCodeSVG } from 'qrcode.react'

const APK_PATH =
  import.meta.env.VITE_APK_URL?.trim() || '/descargas/valopedia.apk'

export default function DownloadSection() {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const apkUrl = /^https?:\/\//i.test(APK_PATH)
    ? APK_PATH
    : `${origin}${APK_PATH}`

  return (
    <section className="band band--download" id="descargar">
      <div className="band__head" data-reveal>
        <h2 className="band__title">Descargar</h2>
        <p className="band__lede">
          Lleva Valopedia al móvil. Escanea el código con tu teléfono o descarga
          el APK directamente.
        </p>
      </div>

      <div className="download" data-reveal>
        <div className="download__info">
          <span className="download__platform">Android · APK</span>
          <h3 className="download__title">Valopedia en tu bolsillo</h3>
          <p className="download__desc">
            Agentes, mapas, arsenal y rangos en una app nativa. Instálala en
            segundos, sin tiendas.
          </p>

          <a className="btn btn--primary download__btn" href={apkUrl} download>
            Descargar APK <span aria-hidden="true">↓</span>
          </a>
          <p className="download__meta">Versión 1.0.1 · ~55 MB · Android</p>

          <ol className="download__steps">
            <li>Abre el APK descargado.</li>
            <li>
              Si Android lo pide, permite «instalar apps de origen desconocido».
            </li>
            <li>Instala y abre Valopedia.</li>
          </ol>
        </div>

        <div className="download__qr">
          <div className="download__qr-frame">
            <QRCodeSVG
              value={apkUrl}
              size={180}
              bgColor="#ffffff"
              fgColor="#0c0e11"
              level="M"
            />
          </div>
          <span className="download__qr-label">Escanea para descargar</span>
        </div>
      </div>
    </section>
  )
}
