import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import CityMarker from './CityMarker'
import CityPopup from './CityPopup'

import { partners } from '../../data/partners'

const cities = [
  {
    en: 'Graz',
    country: 'AT',
    role: 'PL',
    position: 'left-[21.2557%] top-[68.4432%]',
    partnerIds: ['graz', 'stadtlabor', 'aeeIntec'],
  },
  {
    en: 'Vinnytsia',
    country: 'UA',
    role: 'PP',
    position: 'left-[58.4806%] top-[45.1030%]',
    partnerIds: ['vinnytsia'],
  },
  {
    en: 'Vienna',
    country: 'AT',
    role: 'KP',
    position: 'left-[23.9251%] top-[56.1655%]',
    partnerIds: ['vienna', 'ait', 'gruenstattgrau' ],
  },
  {
    en: 'St. Pölten',
    country: 'AT',
    role: 'KP',
    position: 'left-[21.7874%] top-[56.2032%]',
    partnerIds: ['stPoelten'],
  },
   {
    en: 'Lviv',
    country: 'UA',
    role: 'FC',
    position: 'left-[45.8046%] top-[38.5308%]',
    partnerIds: ['lviv'],
    },
  {
    en: 'Zhytomyr',
    country: 'UA',
    role: 'FC',
    position: 'left-[59.0249%] top-[34.0763%]',
    partnerIds: ['zhytomyr'],
  },
//   {
//     en: 'Prague',
//     country: 'CZ',
//     role: 'KP',
//     position: 'left-[18.35%] top-[36%]',
//     partnerIds: ['iprPrague'],
//   },
] as const

const roleColors = {
  PL: 'bg-[#123c3d]',
  PP: 'bg-[#2058a1]',
  KP: 'bg-[#216c45]',
  FC: 'bg-[#a65319]',
}

const roleCodes = {
  PL: 'PL',
  PP: 'PP (UA)',
  KP: 'KP',
  FC: 'FC (UA)',
}

const countries = {
  AT: { en: 'Austria', uk: 'Австрія' },
  UA: { en: 'Ukraine', uk: 'Україна' },
//   CZ: { en: 'Czechia', uk: 'Чехія' },
}

export default function ProjectCities() {
  const { t, i18n } = useTranslation()

  const [cityIndex, setCityIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [popupOpen, setPopupOpen] = useState(false)

  const selectedCity = cities[cityIndex]

  const language = i18n.language.startsWith('uk')
    ? 'uk'
    : 'en'

  const selectedPartners = partners.filter(partner =>
    selectedCity.partnerIds.some(id => id === partner.id)
  )

  const selectCity = (index: number) => {
    setCityIndex(index)
    setPopupOpen(true)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopupOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <section id="cities" className="scroll-mt-6">

      <h2 className="mb-4 text-2xl font-bold text-brand-dark">
        {t('home.cities')}
      </h2>

      <div className="rounded-[14px] border border-brand-border bg-white">

        {/* PROJECT MAP */}

        <div className="relative aspect-[770/315]">

          <img
            src={
              import.meta.env.BASE_URL +
              'maps/green4ukr-project-map.svg'
            }
            alt=""
            className="absolute inset-0 size-full rounded-t-[14px]"
            onClick={() => setPopupOpen(false)}
          />

          {/* CITY MARKERS */}

          {cities.map((city, index) => (

            <CityMarker
              key={city.en}
              name={t(`home.cityNames.${index}`)}
              position={city.position}
              color={roleColors[city.role]}
              selected={popupOpen && index === cityIndex}
              highlighted={index === hoveredIndex}
              onSelect={() => selectCity(index)}
              onHover={hovered =>
                setHoveredIndex(hovered ? index : null)
              }
            />

          ))}

          {/* DESKTOP CITY POPUP */}

          {popupOpen && (
            <div className="hidden sm:block">

              <CityPopup
                city={t(`home.cityNames.${cityIndex}`)}
                country={countries[selectedCity.country][language]}
                position={selectedCity.position}
                partners={selectedPartners}
                onClose={() => setPopupOpen(false)}
              />

            </div>
          )}

        </div>

        {/* MOBILE CITY POPUP */}

        {popupOpen && (
          <div className="relative mx-4 mt-3 flex min-h-12 justify-center sm:hidden">

            <div className="relative w-full [&>div]:static [&>div]:m-0 [&>div]:w-full [&>div]:translate-x-0 [&>div]:translate-y-0 [&>div>span:last-child]:hidden">

              <CityPopup
                city={t(`home.cityNames.${cityIndex}`)}
                country={countries[selectedCity.country][language]}
                position=""
                partners={selectedPartners}
                onClose={() => setPopupOpen(false)}
              />

            </div>

          </div>
        )}

        {/* CITY BUTTONS */}

        <div className="p-4">

          <div className="flex flex-wrap gap-2">

            {cities.map((city, index) => {

              const active =
                index === hoveredIndex ||
                (popupOpen && index === cityIndex)

              return (
                <button
                  key={city.en}
                  type="button"
                  aria-pressed={index === cityIndex}
                  aria-expanded={popupOpen && index === cityIndex}
                  onClick={() => selectCity(index)}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  className={`
                    rounded-lg border px-3 py-2 text-sm
                    transition-all duration-200
                    ${
                      active
                        ? 'border-[#10b981] ring-1 ring-[#10b981]'
                        : 'border-brand-border'
                    }
                    ${
                      index === cityIndex
                        ? 'bg-brand-dark text-white'
                        : 'bg-white text-brand-dark'
                    }
                  `}
                >

                  <span
                    aria-hidden="true"
                    className={`
                      mr-2 inline-block size-2.5 rounded-full
                      ${roleColors[city.role]}
                    `}
                  />

                  {t(`home.cityNames.${index}`)}

                </button>
              )
            })}

          </div>

          {/* SELECTED CITY INFORMATION */}

          <p className="mt-3" aria-live="polite">

            <strong>
              {t(`home.cityNames.${cityIndex}`)}
            </strong>

            {' · '}
            {roleCodes[selectedCity.role]}
            {' · '}
            {t(`home.roles.${selectedCity.role}`)}

          </p>

          {/* MAP LEGEND */}

          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-brand-border pt-3 text-xs text-brand-dark">

            {(Object.keys(roleColors) as Array<keyof typeof roleColors>).map(role => (

              <li
                key={role}
                className="flex items-center gap-2"
              >

                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full ${roleColors[role]}`}
                />

                <span>

                  <strong>{roleCodes[role]}</strong>
                  {' · '}
                  {t(`home.roles.${role}`)}

                </span>

              </li>

            ))}

          </ul>

        </div>

      </div>

      {/* MAP ATTRIBUTION */}

      <p className="mt-2 text-xs text-brand-muted">
        Natural Earth · World Atlas
      </p>

    </section>
  )
}