import { useEffect } from 'react'
import { CIVIL } from '../content/civil'
import { applyCivilShareMeta } from '../lib/civilShareMeta'

const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CIVIL.mapsQuery)}`

const HOJAS_CORTAS = '/decor/separadores/hojas-cortas.png?v=2'
const DIVISOR = '/decor/separadores/divisor-hojas-separador.png?v=2'

export function CivilPage() {
  useEffect(() => {
    const prev = document.title
    applyCivilShareMeta()
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <div className="civil-page">
      <div className="civil-stack">
        <article className="civil-flyer" aria-label="Flyer Registro Civil">
          <div className="civil-flyer-inner">
            {/* Misma composición que la 1ª sección de la invitación (Presentación) */}
            <div className="civil-hero">
              <div className="inv-names">
                <h1 className="inv-name">{CIVIL.novios.ella}</h1>
                <span className="inv-amp" aria-hidden>
                  &amp;
                </span>
                <h1 className="inv-name">{CIVIL.novios.el}</h1>
              </div>
              <p className="inv-date">{CIVIL.fechaLabel}</p>
            </div>

            <img className="civil-sep" src={DIVISOR} alt="" />

            <p className="civil-time">{CIVIL.horario}</p>

            <img className="civil-sep civil-sep--sm" src={HOJAS_CORTAS} alt="" />

            <p className="civil-place">{CIVIL.lugar}</p>
            <p className="civil-address">{CIVIL.calle}</p>
            <p className="civil-city">{CIVIL.ciudad}</p>

            <img className="civil-sep" src={DIVISOR} alt="" />

            <p className="civil-invite">{CIVIL.invitacion}</p>

            <img
              className="civil-sello"
              src="/decor/monograma-va.png?v=4"
              alt="Monograma Vanesa y Augusto"
            />
          </div>
        </article>

        <div className="civil-toolbar" role="group" aria-label="Acciones">
          <button type="button" onClick={() => window.print()}>
            Imprimir / PDF
          </button>
          <a href={mapsHref} target="_blank" rel="noopener noreferrer">
            Abrir mapa
          </a>
        </div>
      </div>
    </div>
  )
}
