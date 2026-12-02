import { useTranslation } from 'react-i18next'
import { LogIn, LogOut } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import LanguageSwitcher from '../common/LanguageSwitcher'

interface HeaderProps {
  showLectures: boolean
  onOpenAdmin: () => void
  onSignIn: () => void
}

export default function Header({
  showLectures,
  onOpenAdmin,
  onSignIn,
}: HeaderProps) {
  const { t } = useTranslation()

  const {
    isAdmin,
    isAuthenticated,
    loading,
    signOut,
  } = useAuth()

  const buttonClass =
    'inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10'

  return (
    <header className="bg-brand-dark text-white">
      <div className="mx-auto max-w-platform px-7 pt-[25px] pb-[37px] max-[650px]:px-[18px] max-[650px]:pt-[22px] max-[650px]:pb-5">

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
              Green4UKR · {t('navigation.knowledgeHub')}
            </div>

            <div className="mt-1">
              {t('header.cooperation')}
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2 max-[650px]:ml-0 max-[650px]:w-full max-[650px]:justify-between">

            <LanguageSwitcher />

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className={buttonClass}
              >
                {t('admin.title')}
              </button>
            )}

            {!loading && (
              isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => void signOut().catch(console.error)}
                  className={buttonClass}
                >
                  <LogOut size={16} />
                  {t('common.signOut')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className={`${buttonClass} bg-brand-primary`}
                >
                  <LogIn size={16} />
                  {t('common.signIn')}
                </button>
              )
            )}

          </div>

        </div>

        <nav aria-label={t('home.navigationLabel')} className="mt-5 flex flex-wrap gap-2 [&>a]:min-h-11">
          <a href="#home" aria-current={!showLectures ? 'page' : undefined} className={`${buttonClass} aria-[current=page]:bg-brand-primary`}>
            {t('home.navigationHome')}
          </a>
          <a href="#lectures" aria-current={showLectures ? 'page' : undefined} className={`${buttonClass} aria-[current=page]:bg-brand-primary`}>
            {t('navigation.knowledgeHub')}
          </a>
        </nav>

        {showLectures && <>
        <h1 className="mt-[27px] mb-[10px] text-[clamp(28px,4vw,46px)] leading-[1.12] font-bold tracking-[-0.03em]">
          {t('header.title')}
        </h1>

        <p className="max-w-[720px] leading-[1.6] text-brand-light">
          {t('header.description')}
        </p>
        </>}

      </div>
    </header>
  )
}
