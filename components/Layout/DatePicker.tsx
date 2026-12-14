import React, { useEffect, useSyncExternalStore } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/de'
import 'dayjs/locale/en'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useTheme } from '@mui/material'

interface HeaderDatePickerProps {
  datePickerValue: dayjs.Dayjs | null
  datePickerSetValue: (value: dayjs.Dayjs | null) => void
  minDate: dayjs.Dayjs
  maxDate: dayjs.Dayjs
}

function disableWeekends(date: Dayjs) {
  return date.get('day') === 0 || date.get('day') === 6
}

let currentLocale: string | null = null

function subscribeToLocale(callback: () => void) {
  const handleLanguageChange = (event: Event) => {
    const customEvent = event as CustomEvent<{ locale?: string }>
    if (customEvent.detail?.locale) {
      currentLocale = customEvent.detail.locale
      callback()
    }
  }

  window.addEventListener('languageChange', handleLanguageChange)
  return () => {
    window.removeEventListener('languageChange', handleLanguageChange)
  }
}

function getLocaleSnapshot(): string {
  if (currentLocale !== null) {
    return currentLocale
  }
  return localStorage.getItem('i18nextLng') || 'en'
}

function getServerLocaleSnapshot(): string {
  return 'en'
}

export default function HeaderDatePicker({
  datePickerValue,
  datePickerSetValue,
  minDate,
  maxDate,
}: HeaderDatePickerProps) {
  const theme = useTheme()
  const locale = useSyncExternalStore(subscribeToLocale, getLocaleSnapshot, getServerLocaleSnapshot)

  useEffect(() => {
    dayjs.locale(locale)
  }, [locale])

  const getDateFormat = () => {
    switch (locale) {
      case 'de':
        return 'DD.MM.YYYY' // German format
      case 'en':
      default:
        return 'DD/MM/YYYY' // English format
    }
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={locale}>
      <DatePicker
        closeOnSelect
        minDate={minDate}
        maxDate={maxDate}
        shouldDisableDate={disableWeekends}
        value={datePickerValue}
        onChange={(newValue) => {
          if (dayjs(newValue).isValid()) datePickerSetValue(newValue)
        }}
        format={getDateFormat()}
        slotProps={{
          textField: {
            sx: {
              backgroundColor: theme.palette.secondary.main,
            },
          },
        }}
      />
    </LocalizationProvider>
  )
}
