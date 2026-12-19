import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import {
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

import PartnerCard from '../components/home/PartnerCard'
import ContactCard from '../components/home/ContactCard'
import HomeNavigation from '../components/home/HomeNavigation'
import ProjectEvents from '../components/home/ProjectEvents'
import ProjectCities from '../components/home/ProjectCities'

import { partners } from '../data/partners'

const heading = 'mb-4 text-2xl font-bold text-brand-dark'
const panel = 'rounded-[14px] border border-brand-border bg-white p-5'

export default function Home() {
  const { t } = useTranslation()
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)

  const descriptionParts = t('home.description').split('Green4UKR')

  const projectAreas = t('home.projectAreas', {
    returnObjects: true,
  }) as string[]

  return (
    <div className="mx-auto max-w-platform space-y-8 px-4 pb-5 pt-2 sm:space-y-10 sm:px-7 sm:pb-8">

      <div className="!mb-3">
        <HomeNavigation />
      </div>

      {/* PROJECT DESCRIPTION */}

      <section
        id="description"
        className="scroll-mt-6 rounded-[14px] border border-brand-border bg-[#e8f2ee] px-4 py-6 text-brand-dark sm:px-10 sm:py-8"
      >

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

      <ProjectCities />

      {/* PROJECT EVENTS */}

      <ProjectEvents />

      {/* PROJECT PARTNERS */}

      <section id="partners" className="scroll-mt-6">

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

      <section id="contacts" className="scroll-mt-6">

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

          <div className="flex w-full shrink-0 items-center justify-center md:flex-row md:w-56 md:shrink-0 lg:w-64">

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