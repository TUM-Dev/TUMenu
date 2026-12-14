import languageDetector from '../lib/languageDetector'
import { useRouter } from 'next/router'
import { Box, Typography, useTheme } from '@mui/material'
import Link from 'next/link'
import ReactCountryFlag from 'react-country-flag'
import { useTranslation } from 'next-i18next/pages'

const LanguageSwitchLink = ({ locale, ...rest }) => {
  const router = useRouter()
  const theme = useTheme()
  const { t } = useTranslation('common')

  const handleLanguageChange = (newLocale) => {
    router.push(router.pathname, router.asPath, { locale: newLocale })
    const event = new CustomEvent('languageChange', { detail: { locale: newLocale } })
    window.dispatchEvent(event)
  }

  let href = rest.href || router.asPath
  let pName = router.pathname
  Object.keys(router.query).forEach((k) => {
    if (k === 'locale') {
      pName = pName.replace(`[${k}]`, locale)
      return
    }
    pName = pName.replace(`[${k}]`, router.query[k])
  })
  if (locale) {
    href = rest.href ? `/${locale}${rest.href}` : pName
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing(1),
        position: 'absolute',
        top: theme.spacing(1.5),
        right: { xs: theme.spacing(2), sm: theme.spacing(4) },
      }}>
      <Typography variant="subtitle2" sx={{ color: theme.palette.primary.main }}>
        {t('language')}
      </Typography>
      <Link href={href} onClick={() => handleLanguageChange(locale)}>
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: 0,
            fontSize: theme.spacing(2.5),
            backgroundColor: 'transparent',
            cursor: 'pointer',
            border: 'none',
          }}>
          {locale === 'de' ? (
            <ReactCountryFlag countryCode="DE" svg />
          ) : (
            <ReactCountryFlag countryCode="GB" svg />
          )}
        </button>
      </Link>
    </Box>
  )
}

export default LanguageSwitchLink
