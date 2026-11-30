import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

interface HeaderProps {
  onOpenAdmin: () => void
}

export default function Header({
  onOpenAdmin,
}: HeaderProps) {
  const { t } = useTranslation()
  const { isAdmin } = useAuth()

  return (
    <header className="bg-brand-dark text-white">
      <div className="mx-auto max-w-platform px-7 pt-[25px] pb-[37px] max-[650px]:px-[18px] max-[650px]:pt-[22px] max-[650px]:pb-8">

        <div className="flex flex-wrap items-center gap-5 max-[650px]:gap-3">

          <div className="w-[196px] shrink-0 overflow-hidden rounded-[10px] bg-white p-2 max-[650px]:w-[105px]">
            <img
              className="block h-auto w-full"
              src={`${import.meta.env.BASE_URL}logos/green4ukr-logo.svg`}
              alt="Green4UKR"
            />
          </div>

          <div className="min-w-0 text-xs text-[#c5dcd5]">
            <div className="font-bold uppercase tracking-[0.08em]">
              Green4UKR · Knowledge Hub
            </div>

            <div className="mt-1">
              Austria–Ukraine municipal cooperation
            </div>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="ml-auto rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              {t('admin.title')}
            </button>
          )}

        </div>

        <h1 className="mt-[27px] mb-[10px] text-[clamp(28px,4vw,46px)] leading-[1.12] font-bold tracking-[-0.03em]">
          Lectures & Learning Materials
        </h1>

        <p className="max-w-[720px] leading-[1.6] text-brand-light">
          Explore expert lectures, practical knowledge and
          downloadable presentations on urban green spaces,
          climate resilience and sustainable municipal planning.
        </p>

      </div>
    </header>
  )
}