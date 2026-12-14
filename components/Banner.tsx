import { Typography, useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import { useTranslation } from 'next-i18next/pages'
import Image from 'next/image'
import { useRouter } from 'next/router'
import LanguageSwitchLink from './LanguageSwitcher'
import nextI18nextConfig from '../next-i18next.config'

const assetPrefix = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function Banner() {
  const router = useRouter()
  const theme = useTheme()
  const { t } = useTranslation('common')
  const currentLocale = router.query.locale || nextI18nextConfig.i18n.defaultLocale

  return (
    <Box
      sx={{
        position: 'relative' as const,
        width: '100%',
        height: { xs: theme.spacing(22), sm: theme.spacing(18) },
        zIndex: theme.zIndex.drawer + 1,
      }}>
      <Image
        src={`${assetPrefix}/MGA-8.jpg`}
        fill
        quality={100}
        style={{ objectFit: 'cover', objectPosition: 'bottom', filter: 'brightness(60%)' }}
        priority
        alt="Mensa Garching"
      />
      <Box
        sx={{
          position: 'absolute' as const,
          left: { sm: theme.spacing(5), xs: '50%' },
          top: { sm: '50%', xs: '56%' },
          color: theme.palette.primary.main,
          maxWidth: { xs: '90%', sm: 'calc(100% - 18rem)' },
          width: { xs: '90%', sm: 'unset' },
          textAlign: { sm: 'left', xs: 'center' },
          transform: { xs: 'translate(-50%, -50%)', sm: 'translateY(-50%)' },
        }}>
        <Typography
          variant="h3"
          sx={{ color: theme.palette.primary.light, fontWeight: 600, lineHeight: 1.15 }}>
          TUM<span style={{ color: theme.palette.primary.main }}>enu</span>
        </Typography>
        <Typography
          variant="subtitle1"
          sx={{ paddingLeft: { sm: theme.spacing(0.5), xs: 0 }, mt: theme.spacing(0.5) }}>
          {t('subtitleBanner')}
        </Typography>
      </Box>
      <Typography
        variant="body2"
        sx={{
          position: 'absolute' as const,
          right: '5px',
          bottom: '5px',
          color: theme.palette.primary.main,
          fontSize: theme.spacing(0.85),
        }}>
        Copyright: https://www.meck-architekten.de/projekte/id/2019-mensa-campus-garching/
      </Typography>
      {nextI18nextConfig.i18n.locales.map((locale) => {
        if (locale === currentLocale) return null
        return <LanguageSwitchLink locale={locale} key={locale} />
      })}
    </Box>
  )
}
