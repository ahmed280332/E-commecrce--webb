
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const ThemeContext = createContext(null)

const DEFAULT_CONFIG = {
  brandName: 'MyStore',

  theme: {
    light: {
      background: '#F7F3EA',
      text: '#29251F',
      accent: '#B49A72',
    },
    dark: {
      background: '#101014',
      text: '#F0F1F2',
      accent: '#D1B78F',
    },
  },

  components: {
    button: {
      light: {
        background: '#29251F',
        text: '#FFFFFF',
        hoverBackground: '#B49A72',
        hoverText: '#FFFFFF',
      },
      dark: {
        background: '#E5E7EB',
        text: '#101014',
        hoverBackground: '#FFFFFF',
        hoverText: '#101014',
      },
    },

    navbar: {
      light: {
        background: '#FFFFFF',
        text: '#29251F',
        link: '#776C5D',
        icon: '#29251F',
        badgeBackground: '#B49A72',
        badgeText: '#FFFFFF',
        border: '#E7E0D4',
      },
      dark: {
        background: '#131A2A',
        text: '#F0F1F2',
        link: '#D1D5DB',
        icon: '#F0F1F2',
        badgeBackground: '#B49A72',
        badgeText: '#FFFFFF',
        border: '#383A42',
      },
    },

    footer: {
      light: {
        background: '#FFFFFF',
        text: '#776C5D',
        heading: '#29251F',
        link: '#776C5D',
        icon: '#B49A72',
        border: '#E7E0D4',
      },
      dark: {
        background: '#131A2A',
        text: '#A1A6AF',
        heading: '#F0F1F2',
        link: '#D1D5DB',
        icon: '#D1B78F',
        border: '#383A42',
      },
    },

    cart: {
      light: {
        background: '#F7F3EA',
        text: '#29251F',
        muted: '#776C5D',
        card: '#FFFFFF',
        border: '#E7E0D4',
        buttonBackground: '#29251F',
        buttonText: '#FFFFFF',
        buttonHover: '#B49A72',
        buttonHoverText: '#FFFFFF',
        controlBackground: '#F0EBE1',
      },
      dark: {
        background: '#101014',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        card: '#202126',
        border: '#383A42',
        buttonBackground: '#E5E7EB',
        buttonText: '#101014',
        buttonHover: '#FFFFFF',
        buttonHoverText: '#101014',
        controlBackground: '#292B30',
      },
    },
  },
}

function mergeConfig(saved = {}) {
  const savedComponents = saved.components || {}

  const componentNames = new Set([
    ...Object.keys(DEFAULT_CONFIG.components),
    ...Object.keys(savedComponents),
  ])

  const mergedComponents = {}

  for (const componentName of componentNames) {
    mergedComponents[componentName] = {}

    for (const mode of ['light', 'dark']) {
      mergedComponents[componentName][mode] = {
        ...(DEFAULT_CONFIG.components[componentName]?.[mode] || {}),
        ...(savedComponents[componentName]?.[mode] || {}),
      }
    }
  }

  return {
    ...DEFAULT_CONFIG,
    ...saved,

    theme: {
      light: {
        ...DEFAULT_CONFIG.theme.light,
        ...(saved.theme?.light || {}),
      },
      dark: {
        ...DEFAULT_CONFIG.theme.dark,
        ...(saved.theme?.dark || {}),
      },
    },

    components: mergedComponents,
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light'

    return (
      localStorage.getItem('store-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light')
    )
  })

  const [publishedConfig, setPublishedConfig] = useState(() =>
    mergeConfig()
  )

  const [configLoading, setConfigLoading] = useState(true)

  const loadPublishedConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('website_builder_published')
        .select('config')
        .eq('site_key', 'default')
        .maybeSingle()

      if (error) throw error

      if (data?.config) {
        setPublishedConfig(mergeConfig(data.config))
      }
    } catch (error) {
      console.error('Published website configuration error:', error)
    } finally {
      setConfigLoading(false)
    }
  }

  useEffect(() => {
    loadPublishedConfig()
  }, [])

  useEffect(() => {
    const root = document.documentElement

    const selectedTheme =
      publishedConfig.theme?.[theme] || DEFAULT_CONFIG.theme.light

    const componentColors = {}

    for (const componentName of Object.keys(publishedConfig.components || {})) {
      componentColors[componentName] =
        publishedConfig.components?.[componentName]?.[theme] || {}
    }

    root.classList.toggle('dark', theme === 'dark')
    root.dataset.storeTheme = theme

    root.style.setProperty('--store-background', selectedTheme.background)
    root.style.setProperty('--store-text', selectedTheme.text)
    root.style.setProperty('--store-accent', selectedTheme.accent)

    const variables = {}

    // Button variables
    const button = componentColors.button || {}

    variables['--store-button-background'] = button.background
    variables['--store-button-text'] = button.text
    variables['--store-button-hover-background'] = button.hoverBackground
    variables['--store-button-hover-text'] = button.hoverText

    // Navbar variables
    const navbar = componentColors.navbar || {}

    variables['--store-navbar-background'] = navbar.background
    variables['--store-navbar-text'] = navbar.text
    variables['--store-navbar-link'] = navbar.link
    variables['--store-navbar-icon'] = navbar.icon
    variables['--store-navbar-badge-background'] = navbar.badgeBackground
    variables['--store-navbar-badge-text'] = navbar.badgeText
    variables['--store-navbar-border'] = navbar.border

    // Footer variables
    const footer = componentColors.footer || {}

    variables['--store-footer-background'] = footer.background
    variables['--store-footer-text'] = footer.text
    variables['--store-footer-heading'] = footer.heading
    variables['--store-footer-link'] = footer.link
    variables['--store-footer-icon'] = footer.icon
    variables['--store-footer-border'] = footer.border

    // Cart variables
    const cart = componentColors.cart || {}

    variables['--store-cart-background'] = cart.background
    variables['--store-cart-text'] = cart.text
    variables['--store-cart-muted'] = cart.muted
    variables['--store-cart-card'] = cart.card
    variables['--store-cart-border'] = cart.border
    variables['--store-cart-button-background'] = cart.buttonBackground
    variables['--store-cart-button-text'] = cart.buttonText
    variables['--store-cart-button-hover'] = cart.buttonHover
    variables['--store-cart-button-hover-text'] = cart.buttonHoverText
    variables['--store-cart-control-background'] = cart.controlBackground

    // Automatically generate variables for every builder component
    Object.entries(componentColors).forEach(([componentName, colors]) => {
      Object.entries(colors).forEach(([key, value]) => {
        if (typeof value !== 'string') return

        const cssKey = key.replace(
          /[A-Z]/g,
          letter => `-${letter.toLowerCase()}`
        )

        variables[`--store-${componentName}-${cssKey}`] = value
      })
    })

    // Apply CSS variables
    Object.entries(variables).forEach(([name, value]) => {
      if (value) {
        root.style.setProperty(name, value)
      }
    })

    document.body.style.backgroundColor = selectedTheme.background
    document.body.style.color = selectedTheme.text

    localStorage.setItem('store-theme', theme)
  }, [theme, publishedConfig])

  const toggleTheme = () => {
    setTheme(current => current === 'dark' ? 'light' : 'dark')
  }

  const refreshPublishedConfig = async () => {
    await loadPublishedConfig()
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        publishedConfig,
        configLoading,
        refreshPublishedConfig,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }

  return context
}
