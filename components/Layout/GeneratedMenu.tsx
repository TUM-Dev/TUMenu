import { Box, styled, Typography, useTheme } from '@mui/material'
import { useTranslation } from 'next-i18next/pages'
import { useContext } from 'react'
import { Dishes } from '../../types/FoodPlaceMenu'
import { Menu } from '../../types/Menu'
import CanteenContext from '../CanteenContext'
import NotFound from '../NotFound'
import DishCard from './DishCard'

interface GeneratedMenuProps {
  menu: Menu | null
}

const getRandomDish = (dishes: Dishes[]): Dishes | null => {
  if (dishes.length === 0) return null
  const randomIndex = Math.floor(Math.random() * dishes.length)
  return dishes[randomIndex]
}

export const createRandomMenu = (meals: Dishes[]): Menu => {
  const getDishSuggestions = (dishTypes: string[]): Dishes[] =>
    meals.filter((meal) => dishTypes.includes(meal.dish_type))

  const firstDishSuggestions = getDishSuggestions(['Studitopf', 'Beilagen'])
  const secondDishSuggestions = getDishSuggestions([
    'Grill',
    'Vegetarisch',
    'Fleisch',
    'Wok',
    'Pasta',
    'Pizza',
  ])
  const thirdDishSuggestions = getDishSuggestions(['Süßspeise'])

  return {
    firstDish: getRandomDish(firstDishSuggestions),
    secondDish: getRandomDish(secondDishSuggestions),
    thirdDish: getRandomDish(thirdDishSuggestions),
  }
}

const Circle = styled('div')(({ theme }) => ({
  color: theme.palette.primary.main,
  backgroundColor: theme.palette.primary.light,
  borderRadius: '50%',
  width: theme.spacing(4),
  height: theme.spacing(4),
  textAlign: 'center',
}))

const CircleTitleContainer = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1),
  fontWeight: 600,
  color: theme.palette.primary.dark,
  backgroundColor: theme.palette.primary.main,
  width: 'fit-content',
}))

export default function GeneratedMenu({ menu }: GeneratedMenuProps) {
  const { labels } = useContext(CanteenContext)
  const theme = useTheme()
  const { t } = useTranslation('common')

  if (menu && (menu.firstDish || menu.secondDish || menu.thirdDish)) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: { xs: 'center', sd: 'flex-start' },
          gap: theme.spacing(4),
          my: theme.spacing(4),
        }}>
        {menu && menu.firstDish && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              rowGap: theme.spacing(5),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CircleTitleContainer>
              <Circle>
                <Typography variant="h6">1</Typography>
              </Circle>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {t('firstDish')}
              </Typography>
            </CircleTitleContainer>
            {menu && <DishCard meal={menu.firstDish} labels={labels} />}
          </Box>
        )}
        {menu && menu.secondDish && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              rowGap: theme.spacing(5),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CircleTitleContainer>
              <Circle>
                <Typography variant="h6">2</Typography>
              </Circle>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {t('secondDish')}
              </Typography>
            </CircleTitleContainer>
            <DishCard meal={menu.secondDish} labels={labels} />
          </Box>
        )}
        {menu && menu.thirdDish && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              rowGap: theme.spacing(5),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CircleTitleContainer>
              <Circle>
                <Typography variant="h6">3</Typography>
              </Circle>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Dessert
              </Typography>
            </CircleTitleContainer>
            <DishCard meal={menu.thirdDish} labels={labels} />
          </Box>
        )}
      </Box>
    )
  }
  return <NotFound translationString="noMenu" imageSource="/no_menu.svg" />
}
