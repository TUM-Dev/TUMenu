import React, { useEffect, useState, useRef, useContext, useMemo } from 'react'
import { useTranslation } from 'next-i18next/pages'
import { Box, Typography, useTheme, Button, Tabs, Tab, useMediaQuery } from '@mui/material'
import FilterAltIcon from '@mui/icons-material/FilterAlt'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import minMax from 'dayjs/plugin/minMax'
import { Dishes } from '../../types/FoodPlaceMenu'
import { Menu } from '../../types/Menu'
import LayoutContainerHeader from './LayoutContainerHeader'
import CardGrid from './CardGrid'
import NotFound from '../NotFound'
import GeneratedMenu, { createRandomMenu } from './GeneratedMenu'
import FilterDropdown from './FilterDropdown'
import CanteenContext from '../CanteenContext'

dayjs.extend(weekOfYear)
dayjs.extend(minMax)

export default function LayoutContainer() {
  const theme = useTheme()
  const { t } = useTranslation('common')
  const { foodPlaceMenu, labels } = useContext(CanteenContext)

  const [value, setValue] = useState<dayjs.Dayjs | null>(dayjs())
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  const [filteredValue, setFilteredValue] = useState<string>('All')
  const [showMenu, setShowMenu] = useState<boolean>(false)
  const [generatedMenu, setGeneratedMenu] = useState<Menu | null>(null)
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)

  const [prevFoodPlaceMenu, setPrevFoodPlaceMenu] = useState(foodPlaceMenu)
  if (foodPlaceMenu !== prevFoodPlaceMenu) {
    setPrevFoodPlaceMenu(foodPlaceMenu)
    setFilteredValue('All')
    setShowMenu(false)
    setGeneratedMenu(null)
  }

  const initialMeals = useMemo<Dishes[]>(() => {
    if (foodPlaceMenu.weeks.length === 0) return []
    return foodPlaceMenu.weeks
      .filter((week) => week.year === value?.year() && week.number === value.week())
      .flatMap((week) => week.days.filter((day) => dayjs(day.date).isSame(value, 'day')))
      .flatMap((dailyMenu) => dailyMenu.dishes)
  }, [foodPlaceMenu, value])

  const { minDate, maxDate } = useMemo(() => {
    if (foodPlaceMenu.weeks.length === 0) {
      const today = dayjs()
      return { minDate: today, maxDate: today }
    }
    const latestWeek = Math.max(...foodPlaceMenu.weeks.map((week) => week.number))
    const firstWeek = Math.min(...foodPlaceMenu.weeks.map((week) => week.number))
    const lastDay = dayjs.max(
      foodPlaceMenu.weeks
        .filter((week) => week.number === latestWeek)[0]
        .days.map((day) => dayjs(day.date)),
    )
    const firstDay = dayjs.min(
      foodPlaceMenu.weeks
        .filter((week) => week.number === firstWeek)[0]
        .days.map((day) => dayjs(day.date)),
    )
    return {
      minDate: firstDay ?? dayjs(),
      maxDate: lastDay ?? dayjs(),
    }
  }, [foodPlaceMenu])

  const filteredMeals = useMemo<Dishes[]>(() => {
    if (selectedLabels.length === 0) return initialMeals
    return initialMeals.filter((meal) =>
      meal.labels.every((label) => !selectedLabels.includes(label)),
    )
  }, [initialMeals, selectedLabels])

  const mealsShown = useMemo<Dishes[]>(() => {
    if (filteredValue !== 'All' && filteredValue !== 'Disable') {
      return filteredMeals.filter((meal) => meal.dish_type === filteredValue)
    }
    return filteredMeals
  }, [filteredMeals, filteredValue])

  const disableButtons = initialMeals.length === 0
  const matches = useMediaQuery('(min-width:28.125em)')

  const updateSelectedLabels = (nextLabels: string[]) => {
    setSelectedLabels(nextLabels)
    if (showMenu) {
      const nextFilteredMeals =
        nextLabels.length === 0
          ? initialMeals
          : initialMeals.filter((meal) => meal.labels.every((label) => !nextLabels.includes(label)))
      setGeneratedMenu(createRandomMenu(nextFilteredMeals))
    }
  }

  const handleCheck = (name: string) => {
    const nextLabels = selectedLabels.includes(name)
      ? selectedLabels.filter((item) => item !== name)
      : [...selectedLabels, name]
    updateSelectedLabels(nextLabels)
  }

  const handleDateChange = (newValue: dayjs.Dayjs | null) => {
    setValue(newValue)
    setFilteredValue('All')
    setShowMenu(false)
    setGeneratedMenu(null)
  }

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen)
  }

  const handleClose = (event: Event | React.SyntheticEvent) => {
    if (anchorEl && anchorEl.contains(event.target as HTMLElement)) {
      return
    }
    setOpen(false)
  }

  // return focus to the button when we transitioned from !open -> open
  const prevOpen = useRef(open)
  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorEl?.focus()
    }
    prevOpen.current = open
  }, [open, anchorEl])

  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setFilteredValue(newValue)
    if (newValue !== 'Disable') {
      setShowMenu(false)
    }
  }

  const handleGenerateMenu = () => {
    setFilteredValue('Disable')
    setShowMenu(true)
    setGeneratedMenu(createRandomMenu(filteredMeals))
  }

  return (
    <Box
      sx={{
        minHeight: '100%',
        px: theme.spacing(4),
        py: theme.spacing(2),
        backgroundColor: `${theme.palette.primary.main} !important`,
        zoom: 1,
      }}>
      <LayoutContainerHeader
        datePickerValue={value}
        datePickerSetValue={handleDateChange}
        minDate={minDate}
        maxDate={maxDate}
      />
      <Box
        sx={{ borderBottom: 2, borderColor: 'divider', display: 'flex', justifyContent: 'center' }}>
        <Tabs
          value={filteredValue}
          onChange={handleChange}
          sx={{ mt: theme.spacing(1) }}
          variant="scrollable"
          scrollButtons
          allowScrollButtonsMobile>
          <Tab value="All" label={t('all')} disabled={disableButtons} />
          <Tab value="Fleisch" label={t('meat')} disabled={disableButtons} />
          <Tab value="Vegetarisch" label={t('vegetarian')} disabled={disableButtons} />
          <Tab value="Wok" label="Wok" disabled={disableButtons} />
          <Tab value="Grill" label="Grill" disabled={disableButtons} />
          <Tab value="Pasta" label="Pasta" disabled={disableButtons} />
          <Tab value="Pizza" label="Pizza" disabled={disableButtons} />
          <Tab value="Studitopf" label={t('studyPot')} disabled={disableButtons} />
          <Tab value="Beilagen" label={t('sideDish')} disabled={disableButtons} />
          <Tab value="Süßspeise" label={t('dessert')} disabled={disableButtons} />
          <Tab value="Disable" label="Disabled" sx={{ display: 'none', pointerEvents: 'none' }} />
        </Tabs>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: { xs: 'center', sd: 'space-between' },
          gap: { xs: theme.spacing(1), sd: '0' },
          mt: theme.spacing(2),
        }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          {t('cardGridHeading')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing(2),
          }}>
          <Button
            variant="contained"
            size={matches ? 'medium' : 'small'}
            disabled={disableButtons}
            onClick={handleGenerateMenu}
            sx={{
              backgroundColor: theme.palette.primary.light,
              color: theme.palette.primary.main,
            }}>
            {t('generateMenu')}
          </Button>
          <Button
            startIcon={<FilterAltIcon />}
            variant="contained"
            size={matches ? 'medium' : 'small'}
            disabled={disableButtons}
            ref={setAnchorEl}
            aria-controls={open ? 'composition-menu' : undefined}
            aria-expanded={open ? 'true' : undefined}
            aria-haspopup="true"
            onClick={handleToggle}
            sx={{
              backgroundColor: theme.palette.primary.light,
              color: theme.palette.primary.main,
            }}>
            {`${t('labelFilter')}(${selectedLabels.length})`}
          </Button>
        </Box>
      </Box>
      {mealsShown.length !== 0 && !showMenu ? (
        <CardGrid dailyMeals={mealsShown} labels={labels} />
      ) : (
        <>{!showMenu && <NotFound translationString="notFound" imageSource="/not_found.svg" />}</>
      )}
      {showMenu && <GeneratedMenu menu={generatedMenu} />}
      {open && (
        <FilterDropdown
          open={open}
          anchorEl={anchorEl}
          handleClose={handleClose}
          handleCheck={handleCheck}
          selectedLabels={selectedLabels}
          setSelectedLabels={updateSelectedLabels}
        />
      )}
    </Box>
  )
}
