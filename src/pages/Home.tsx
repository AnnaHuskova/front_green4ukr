import { useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ArrowRight, MapPin, X, ExternalLink, ChevronDown, ChevronUp, } from 'lucide-react'

import PartnerCard from '../components/home/PartnerCard'
import ContactCard from '../components/home/ContactCard'

const cities = [
  { en: 'Graz', role: 'PL', position: 'left-[21.2557%] top-[68.4432%]' },
  { en: 'Vinnytsia', role: 'PP', position: 'left-[58.4806%] top-[45.1030%]' },
  { en: 'Vienna', role: 'KP', position: 'left-[23.9251%] top-[56.1655%]' },
  { en: 'St. Pölten', role: 'KP', position: 'left-[21.7874%] top-[56.2032%]' },
  { en: 'Lviv', role: 'FC', position: 'left-[45.8046%] top-[38.5308%]' },
  { en: 'Zhytomyr', role: 'FC', position: 'left-[59.0249%] top-[34.0763%]' },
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

const homeImages = import.meta.glob<string>(
  '../assets/home/*.{webp,png,jpg,jpeg,svg}',
  { eager: true, query: '?url', import: 'default' },
)

const partners = [
  {
    id: 'graz',
    logo: 'graz.png',
    url: 'https://www.graz.at/',
  },
  {
    id: 'vinnytsia',
    logo: 'vinnytsia.svg',
    url: 'https://vmr.gov.ua/',
  },
  {
    id: 'vienna',
    logo: 'vienna.svg',
    url: 'https://www.wien.gv.at/stadtplanung/strategische-landschaftsplanung',
  },
  {
    id: 'stPoelten',
    logo: 'st-poelten.avif',
    url: 'https://www.st-poelten.at/gv-buergerservice/rathaus/abteilungen/ii-3-klimakoordinationsstelle',
  },
  {
    id: 'aeeIntec',
    logo: 'aee-intec.svg',
    url: 'https://www.aee-intec.at/en/',
  },
  {
    id: 'ait',
    logo: 'ait.svg',
    url: 'https://www.ait.ac.at/en/about-the-ait/center/center-for-innovation-systems-policy',
  },
  {
    id: 'gruenstattgrau',
    logo: 'gruenstattgrau.png',
    url: 'https://gruenstattgrau.at/en/',
  },
  {
    id: 'stadtlabor',
    logo: 'stadtlabor.png',
    url: 'https://stadtlaborgraz.at/',
  },
]

const projectEvents = [
  { status: 'past', imagePrefix: 'event-1' },
  { status: 'past', imagePrefix: 'event-2', materials: true },
  { status: 'upcoming', imagePrefix: 'event-3' },
] as const

const eventColors = {
  past: {
    dot: 'bg-emerald-700',
    badge: 'bg-emerald-50 text-emerald-900',
  },
  upcoming: {
    dot: 'bg-amber-600',
    badge: 'bg-amber-50 text-amber-900',
  },
}

const heading = 'mb-4 text-2xl font-bold text-brand-dark'
const panel = 'rounded-[14px] border border-brand-border bg-white p-5'

export default function Home() {
  const { t } = useTranslation()
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)

  const [cityIndex, setCityIndex] = useState(0)
  const selectedCity = cities[cityIndex]

  const [eventIndex, setEventIndex] = useState(0)
  const [eventOpen, setEventOpen] = useState(false)

  const dialog = useRef<HTMLDialogElement>(null)

  const selectedEvent = projectEvents[eventIndex]
  const eventTitle = t(`home.eventTitles.${eventIndex}`)

  const eventPhotos = Object.entries(homeImages)
    .filter(([path]) => {
      const filename = path.split('/').at(-1)?.split('.')[0]

      return (
        filename === selectedEvent.imagePrefix ||
        filename?.startsWith(selectedEvent.imagePrefix + '-')
      )
    })
    .sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true })
    )

  useEffect(() => {
    const element = dialog.current

    if (eventOpen && element && !element.open) {
      element.showModal()
    }

    if (!eventOpen && element?.open) {
      element.close()
    }
  }, [eventOpen])

  const descriptionParts = t('home.description').split('Green4UKR')

  const projectAreas = t('home.projectAreas', {
    returnObjects: true,
  }) as string[]

  return (
    <div className="mx-auto max-w-platform space-y-8 px-4 py-5 sm:space-y-10 sm:px-7 sm:py-8">

      {/* PROJECT DESCRIPTION */}

        <section className="rounded-[14px] border border-brand-border bg-[#e8f2ee] px-4 py-6 text-brand-dark sm:px-10 sm:py-8">

          <h1 className="mb-3 text-[clamp(28px,4vw,46px)] font-bold">

            <a
              href="https://www.linkedin.com/groups/40614496/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 transition-colors hover:text-brand-primary"
            >
              Green4UKR

              <ExternalLink
                size={22}
                aria-hidden="true"
              />

            </a>

          </h1>

          <h2 className="mb-3 text-xl font-semibold text-brand-primary">
            {t('home.projectSubtitle')}
          </h2>

          <p className="w-full text-base leading-relaxed sm:text-xl">
            {descriptionParts[0]}
            <strong>Green4UKR</strong>
            {descriptionParts[1]}
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed sm:text-lg">

            {projectAreas.map(goal => (
              <li key={goal}>{goal}</li>
            ))}

          </ul>

          {/* EXPANDABLE PROJECT DESCRIPTION */}

          <div
            id="project-description-details"
            hidden={!descriptionExpanded}
          >

            <p className="mt-4 text-base leading-relaxed sm:text-lg">
              {t('home.projectValues')}
            </p>

            <p className="mt-4 text-base leading-relaxed sm:text-lg">
              {t('home.projectIntegration')}
            </p>

          </div>

          {/* READ MORE / READ LESS */}

          <div className="mt-4">

            <button
              type="button"
              aria-expanded={descriptionExpanded}
              aria-controls="project-description-details"
              onClick={() => setDescriptionExpanded(previous => !previous)}
              className="inline-flex items-center gap-2 font-semibold text-brand-primary hover:underline"
            >

              {descriptionExpanded
                ? t('home.readLess')
                : t('home.readMore')}

              {descriptionExpanded ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}

            </button>

          </div>

          {/* KNOWLEDGE HUB */}

          <a
            href="#lectures"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 font-semibold text-white hover:bg-brand-primary"
          >

            {t('home.library')}

            <ArrowRight size={17} aria-hidden="true" />

          </a>

        </section>

      {/* PROJECT CITIES */}

      <section>

        <h2 className={heading}>
          {t('home.cities')}
        </h2>

        <div className="overflow-hidden rounded-[14px] border border-brand-border bg-white">

          <div className="relative aspect-[770/315]">

            <img
              src={
                import.meta.env.BASE_URL +
                'maps/green4ukr-project-map.svg'
              }
              alt=""
              className="absolute inset-0 size-full"
            />

            {cities.map((city, index) => (
              <button
                key={city.en}
                type="button"
                aria-label={t(`home.cityNames.${index}`)}
                title={t(`home.cityNames.${index}`)}
                aria-pressed={index === cityIndex}
                onClick={() => setCityIndex(index)}
                className={`absolute z-10 grid size-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-white shadow aria-pressed:z-20 aria-pressed:ring-2 aria-pressed:ring-brand-dark sm:size-6 ${city.position} ${roleColors[city.role]}`}
              >
                <MapPin size={12} aria-hidden="true" />
              </button>
            ))}

          </div>

          <div className="p-4">

            <div className="flex flex-wrap gap-2">

              {cities.map((city, index) => (
                <button
                  key={city.en}
                  type="button"
                  aria-pressed={index === cityIndex}
                  onClick={() => setCityIndex(index)}
                  className="rounded-lg border border-brand-border px-3 py-2 text-sm aria-pressed:bg-brand-dark aria-pressed:text-white"
                >
                  <span
                    aria-hidden="true"
                    className={`mr-2 inline-block size-2.5 rounded-full ${roleColors[city.role]}`}
                  />

                  {t(`home.cityNames.${index}`)}
                </button>
              ))}

            </div>

            <p className="mt-3" aria-live="polite">
              <strong>
                {t(`home.cityNames.${cityIndex}`)}
              </strong>
              {' · '}
              {roleCodes[selectedCity.role]}
              {' · '}
              {t(`home.roles.${selectedCity.role}`)}
            </p>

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

        <p className="mt-2 text-xs text-brand-muted">
          Natural Earth · World Atlas
        </p>

      </section>


      {/* PROJECT EVENTS */}

      <section>

        <h2 className={heading}>
          {t('home.events')}
        </h2>

        <ol className="flex overflow-x-auto px-2 pt-3">

          {projectEvents.map((event, index) => (
            <li
              key={event.imagePrefix}
              className="relative min-w-32 flex-1 border-t-2 border-brand-border pt-2 text-center"
            >

              <button
                type="button"
                aria-pressed={index === eventIndex}
                onClick={() => setEventIndex(index)}
                className="min-h-12 w-full px-2 py-2 text-sm text-brand-dark aria-pressed:font-bold aria-pressed:underline"
              >

                <span
                  aria-hidden="true"
                  className={`absolute -top-2 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-white ${eventColors[event.status].dot}`}
                />

                {t(`home.dates.${index}`)}

                <span
                  className={`mx-auto mt-1 block w-fit rounded-full px-2 py-0.5 text-xs ${eventColors[event.status].badge}`}
                >
                  {t(`home.${event.status}`)}
                </span>

              </button>

            </li>
          ))}

        </ol>

        <article
          className={panel + ' mt-3 grid gap-4 sm:grid-cols-[auto_1fr]'}
          aria-live="polite"
        >

          {eventPhotos[0] && (
            <img
              src={eventPhotos[0][1]}
              alt={eventTitle}
              loading="lazy"
              className="aspect-video w-full rounded-lg object-cover sm:w-48"
            />
          )}

          <div>

            <h3 className="font-semibold">
              {eventTitle}
            </h3>

            <p className="mt-2 text-brand-muted">
              {t(`home.eventDescriptions.${eventIndex}`)}
            </p>

            {selectedEvent.status === 'past' && (
              <button
                type="button"
                onClick={() => setEventOpen(true)}
                className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-brand-primary px-4 font-semibold text-white"
              >
                {t('home.eventMore')}
              </button>
            )}

          </div>

        </article>

        <dialog
          ref={dialog}
          aria-labelledby="project-event-title"
          onClose={() => setEventOpen(false)}
          className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-2xl border border-brand-border bg-white text-brand-dark backdrop:bg-brand-dark/70"
        >

          {eventOpen && (
            <>

              <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-brand-border bg-white p-4 sm:px-6">

                <h3
                  id="project-event-title"
                  className="text-lg font-bold sm:text-xl"
                >
                  {eventTitle}
                </h3>

                <button
                  type="button"
                  onClick={() => setEventOpen(false)}
                  aria-label={t('home.eventClose')}
                  className="grid size-11 shrink-0 place-items-center rounded-lg border border-brand-border"
                >
                  <X size={20} aria-hidden="true" />
                </button>

              </div>

              <div className="space-y-4 p-4 sm:p-6">

                <p className="text-sm font-semibold text-brand-muted">
                  {t(`home.dates.${eventIndex}`)}
                </p>

                <p className="leading-relaxed">
                  {t(`home.eventDetails.${eventIndex}`)}
                </p>

                {selectedEvent.status === 'past' &&
                  'materials' in selectedEvent && (
                    <a
                      href="#lectures"
                      onClick={() => setEventOpen(false)}
                      className="font-semibold text-brand-primary underline"
                    >
                      {t('home.materials')}
                    </a>
                  )}

                {eventPhotos.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">

                    {eventPhotos.map(([path, url], index) => (
                      <img
                        key={path}
                        src={url}
                        alt={t('home.eventPhoto', {
                          title: eventTitle,
                          number: index + 1,
                        })}
                        loading="lazy"
                        className="w-full rounded-lg"
                      />
                    ))}

                  </div>
                )}

              </div>

            </>
          )}

        </dialog>

      </section>


      {/* PROJECT PARTNERS */}

      <section>

        <h2 className={heading}>
          {t('home.partners')}
        </h2>

        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">

          {partners.map(partner => (
            <li key={partner.id}>

              <PartnerCard
                id={partner.id}
                logo={partner.logo}
                url={partner.url}
              />

            </li>
          ))}

        </ul>

      </section>


   {/* PROJECT CONTACTS */}

    <section>

      <h2 className={heading}>
        {t('home.contacts')}
      </h2>

      <div className="grid gap-4 lg:grid-cols-2">

        {[
          {
            id: 'christian',
            photo: 'cn_photo.jfif',
            email: 'christian.nussmueller@stadt.graz.at',
            url: 'https://www.graz.at/',
          },
          {
            id: 'anna',
            photo: 'ah_photo.jpg',
            email: 'nebopole@ukr.net',
            url: undefined,
          },
        ].map(contact => (

          <ContactCard
            key={contact.id}
            id={contact.id}
            photo={contact.photo}
            email={contact.email}
            url={contact.url}
          />

        ))}

      </div>

    </section>


      {/* PROJECT SUPPORT */}

<section className={panel}>

  <div className="flex flex-col gap-6 md:flex-row md:items-center">

      {/* SUPPORT DESCRIPTION */}

      <div className="min-w-0 flex-1">

        <h2 className={heading}>
          {t('home.support')}
        </h2>

        <a
          href="https://www.kdz.eu/en/municipalexchangea4u"
          className="font-semibold text-brand-primary underline"
        >
          {t('home.funding')}
        </a>

        <p className="mt-3 leading-relaxed text-brand-muted">

          <Trans
            i18nKey="home.fundingDescription"
            components={{
              kdz: (
                <a
                  href="https://www.kdz.eu/en"
                  className="font-semibold text-brand-primary underline"
                />
              ),
              ada: (
                <a
                  href="https://www.entwicklung.at/en/"
                  className="font-semibold text-brand-primary underline"
                />
              ),
              ulead: (
                <a
                  href="https://www.u-lead.org.ua/"
                  className="font-semibold text-brand-primary underline"
                />
              ),
            }}
          />

        </p>

      </div>

      {/* A4U LOGO */}

      <div className="flex w-full shrink-0 items-center justify-center md:w-56 lg:w-64">

        <img
          src={`${import.meta.env.BASE_URL}logos/partners/A4U_Logo.png`}
          alt="Municipal Exchange Fund Austria–Ukraine (A4U)"
          className="h-auto w-full max-w-64 object-contain"
          loading="lazy"
        />

      </div>

    </div>

  </section>

    </div>
  )
}