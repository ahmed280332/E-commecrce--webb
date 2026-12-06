
import { useEffect, useMemo, useState } from 'react'
import {
  Save,
  Globe,
  LoaderCircle,
  Monitor,
  RotateCcw,
   Palette,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Search,
  LayoutDashboard,
  Menu,
  ShoppingBag,
  CreditCard,
  PanelBottom,
  FileText,
  MessageSquare,
  Smartphone,
  Sun,
  Moon,
  ChevronRight,
  Tablet,
} from 'lucide-react'

import { supabase } from '../../lib/supabase.js'
import { ProductDetailsPreview } from '../ProductDetails.jsx'

const INITIAL_CONFIG = {
  brandName: 'MyStore',

  hero: {
    title: 'Find What You Truly Love.',
    description: 'Discover quality products selected for your everyday life.',
    buttonText: 'Explore Collection',
  },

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

    checkout: {
      light: {
        background: '#F7F3EA',
        text: '#29251F',
        muted: '#776C5D',
        card: '#FFFFFF',
        border: '#E7E0D4',
        inputBackground: '#F7F3EA',
        inputText: '#29251F',
        inputBorder: '#E7E0D4',
        paymentBackground: '#F7F3EA',
        summaryBackground: '#FFFFFF',
        buttonBackground: '#29251F',
        buttonText: '#FFFFFF',
        buttonHover: '#B49A72',
        buttonHoverText: '#FFFFFF',
      },
      dark: {
        background: '#101014',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        card: '#202126',
        border: '#383A42',
        inputBackground: '#292B30',
        inputText: '#FFFFFF',
        inputBorder: '#383A42',
        paymentBackground: '#292B30',
        summaryBackground: '#202126',
        buttonBackground: '#E5E7EB',
        buttonText: '#101014',
        buttonHover: '#FFFFFF',
        buttonHoverText: '#101014',
      },
    },

    products: {
      light: {
        background: '#F7F3EA',
        card: '#FFFFFF',
        text: '#29251F',
        muted: '#776C5D',
        border: '#E7E0D4',
        price: '#29251F',
      },
      dark: {
        background: '#101014',
        card: '#202126',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        border: '#383A42',
        price: '#D1B78F',
      },
    },

    productPage: {
      light: {
        background: '#F7F3EA',
        card: '#FFFFFF',
        text: '#29251F',
        muted: '#776C5D',
        border: '#E7E0D4',
        buttonBackground: '#29251F',
        buttonText: '#FFFFFF',
      },
      dark: {
        background: '#101014',
        card: '#202126',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        border: '#383A42',
        buttonBackground: '#E5E7EB',
        buttonText: '#101014',
      },
    },

    categories: {
      light: {
        background: '#F7F3EA',
        card: '#FFFFFF',
        text: '#29251F',
        muted: '#776C5D',
        border: '#E7E0D4',
      },
      dark: {
        background: '#101014',
        card: '#202126',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        border: '#383A42',
      },
    },
  },

  productPages: {
    default: {
      light: {
        pageBackground: '#F7F3EA',
        text: '#29251F',
        muted: '#776C5D',
        accent: '#B49A72',
        imageBackground: '#F0EBE1',
        cardBackground: '#FFFFFF',
        border: '#E7E0D4',
        buttonBackground: '#29251F',
        buttonText: '#FFFFFF',
        buttonHover: '#B49A72',
        buttonHoverText: '#FFFFFF',
        controlBackground: '#FFFFFF',
      },
      dark: {
        pageBackground: '#101014',
        text: '#F0F1F2',
        muted: '#A1A6AF',
        accent: '#D1B78F',
        imageBackground: '#202126',
        cardBackground: '#202126',
        border: '#383A42',
        buttonBackground: '#E5E7EB',
        buttonText: '#101014',
        buttonHover: '#D1B78F',
        buttonHoverText: '#101014',
        controlBackground: '#292B30',
      },
    },
    products: {},
  },

  faqs: [
    {
      id: 'faq-1',
      question: 'How can I place an order?',
      answer: 'Browse our products, add your favorite items to the cart, and complete the checkout form.',
      visible: true,
    },
    {
      id: 'faq-2',
      question: 'What payment methods do you accept?',
      answer: 'You can pay securely using the available card payment options at checkout.',
      visible: true,
    },
    {
      id: 'faq-3',
      question: 'How long does delivery take?',
      answer: 'Delivery time depends on your location. Our team will provide order updates.',
      visible: true,
    },
    {
      id: 'faq-4',
      question: 'Can I cancel my order?',
      answer: 'Contact our support team as soon as possible if you need to cancel an order.',
      visible: true,
    },
    {
      id: 'faq-5',
      question: 'How can I contact customer support?',
      answer: 'You can contact us using the contact information provided on our website.',
      visible: true,
    },
    {
      id: 'faq-6',
      question: 'Are all products available?',
      answer: 'Product availability and stock information are displayed on the product pages.',
      visible: true,
    },
  ],

  testimonials: [
    {
      id: 'review-1',
      name: 'Emily Johnson',
      location: 'New York',
      review: 'Amazing quality and a wonderful shopping experience. I will definitely shop again!',
      rating: 5,
      initials: 'EJ',
      visible: true,
    },
    {
      id: 'review-2',
      name: 'Michael Anderson',
      location: 'California',
      review: 'The products were exactly as described. Very happy with my purchase.',
      rating: 5,
      initials: 'MA',
      visible: true,
    },
    {
      id: 'review-3',
      name: 'Sophia Williams',
      location: 'Texas',
      review: 'Great experience from browsing to delivery. Highly recommended!',
      rating: 5,
      initials: 'SW',
      visible: true,
    },
    {
      id: 'review-4',
      name: 'James Wilson',
      location: 'Florida',
      review: 'Excellent service and good product quality. Everything went smoothly.',
      rating: 5,
      initials: 'JW',
      visible: true,
    },
  ],
}

const COMPONENT_FIELDS = {
  navbar: [
    ['background', 'Navbar Background'],
    ['text', 'Brand Text'],
    ['link', 'Navigation Links'],
    ['icon', 'Icons'],
    ['badgeBackground', 'Cart Badge Background'],
    ['badgeText', 'Cart Badge Text'],
    ['border', 'Navbar Border'],
  ],

  button: [
    ['background', 'Button Background'],
    ['text', 'Button Text'],
    ['hoverBackground', 'Hover Background'],
    ['hoverText', 'Hover Text'],
  ],

  products: [
    ['background', 'Products Section Background'],
    ['card', 'Product Card Background'],
    ['text', 'Product Name'],
    ['muted', 'Secondary Text'],
    ['border', 'Product Card Border'],
    ['price', 'Product Price'],
  ],

  categories: [
    ['background', 'Categories Background'],
    ['card', 'Category Card Background'],
    ['text', 'Category Text'],
    ['muted', 'Secondary Text'],
    ['border', 'Category Border'],
  ],

  productPage: [
    ['background', 'Product Page Background'],
    ['card', 'Product Information Background'],
    ['text', 'Product Text'],
    ['muted', 'Secondary Text'],
    ['border', 'Product Border'],
    ['buttonBackground', 'Add to Cart Background'],
    ['buttonText', 'Add to Cart Text'],
  ],

  cart: [
    ['background', 'Cart Page Background'],
    ['text', 'Main Text'],
    ['muted', 'Secondary Text'],
    ['card', 'Cart Card Background'],
    ['border', 'Card Border'],
    ['buttonBackground', 'Checkout Button Background'],
    ['buttonText', 'Checkout Button Text'],
    ['buttonHover', 'Checkout Button Hover'],
    ['buttonHoverText', 'Checkout Button Hover Text'],
    ['controlBackground', 'Quantity Control Background'],
  ],

  checkout: [
    ['background', 'Checkout Page Background'],
    ['text', 'Main Text'],
    ['muted', 'Secondary Text'],
    ['card', 'Form Card Background'],
    ['border', 'Card Border'],
    ['inputBackground', 'Input Background'],
    ['inputText', 'Input Text'],
    ['inputBorder', 'Input Border'],
    ['paymentBackground', 'Payment Section Background'],
    ['summaryBackground', 'Order Summary Background'],
    ['buttonBackground', 'Payment Button Background'],
    ['buttonText', 'Payment Button Text'],
    ['buttonHover', 'Payment Button Hover'],
    ['buttonHoverText', 'Payment Button Hover Text'],
  ],

  footer: [
    ['background', 'Footer Background'],
    ['text', 'Footer Text'],
    ['heading', 'Footer Headings'],
    ['link', 'Footer Links'],
    ['icon', 'Footer Icons'],
    ['border', 'Footer Border'],
  ],
}

const PRODUCT_PAGE_FIELDS = [
  ['pageBackground', 'Page Background'],
  ['text', 'Product Text'],
  ['muted', 'Secondary Text'],
  ['accent', 'Accent Color'],
  ['imageBackground', 'Image Background'],
  ['cardBackground', 'Information Card Background'],
  ['border', 'Borders'],
  ['buttonBackground', 'Add to Cart Background'],
  ['buttonText', 'Add to Cart Text'],
  ['buttonHover', 'Button Hover Background'],
  ['buttonHoverText', 'Button Hover Text'],
  ['controlBackground', 'Quantity Control Background'],
]



const GLOBAL_THEME_PRESETS = [
  {
    id: 'champagne-gold',
    name: 'Champagne Gold',
    description: 'Soft champagne, warm ivory and timeless gold.',
    light: {
      background: '#F7F0E3', text: '#342719', muted: '#82745F',
      accent: '#C5A46D', surface: '#FFFCF6', border: '#E8DCC8',
      button: '#342719', buttonText: '#FFFFFF', control: '#EFE5D5',
    },
    dark: {
      background: '#17130F', text: '#F6EEDF', muted: '#B8A98E',
      accent: '#D7B77C', surface: '#252019', border: '#463A2B',
      button: '#D7B77C', buttonText: '#21190F', control: '#30271C',
    },
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    description: 'Deep black with rich metallic gold details.',
    light: {
      background: '#F3F0E9', text: '#201D18', muted: '#777064',
      accent: '#A98543', surface: '#FFFFFF', border: '#DED8CB',
      button: '#201D18', buttonText: '#F8E9C9', control: '#EAE5DA',
    },
    dark: {
      background: '#101010', text: '#F5EBD8', muted: '#A99C86',
      accent: '#D4AF70', surface: '#1D1B18', border: '#40382D',
      button: '#D4AF70', buttonText: '#17130E', control: '#29251F',
    },
  },
  {
    id: 'royal-burgundy',
    name: 'Royal Burgundy',
    description: 'Regal wine tones with sophisticated warm neutrals.',
    light: {
      background: '#F5EDEF', text: '#572B3A', muted: '#8A6871',
      accent: '#8B3A50', surface: '#FFFAFA', border: '#E8D6DB',
      button: '#572B3A', buttonText: '#FFFFFF', control: '#F0E2E6',
    },
    dark: {
      background: '#1D1117', text: '#F8EDEF', muted: '#C0A0AA',
      accent: '#C77B91', surface: '#2B1922', border: '#51313F',
      button: '#C77B91', buttonText: '#24131A', control: '#38232D',
    },
  },
  {
    id: 'emerald-luxe',
    name: 'Emerald Luxe',
    description: 'Elegant emerald green with natural luxury tones.',
    light: {
      background: '#EFF2E9', text: '#244B37', muted: '#728575',
      accent: '#66866A', surface: '#FCFDF9', border: '#D8E2D5',
      button: '#244B37', buttonText: '#FFFFFF', control: '#E4EBDF',
    },
    dark: {
      background: '#101C16', text: '#EDF5EB', muted: '#A3B7A5',
      accent: '#8DBB91', surface: '#1D3024', border: '#38523F',
      button: '#8DBB91', buttonText: '#142219', control: '#293B30',
    },
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    description: 'Romantic rose gold, blush and muted elegance.',
    light: {
      background: '#F8EEEC', text: '#744B4A', muted: '#997B78',
      accent: '#C58F88', surface: '#FFFAF9', border: '#EAD8D4',
      button: '#744B4A', buttonText: '#FFFFFF', control: '#F1E2DE',
    },
    dark: {
      background: '#211719', text: '#F7E9E6', muted: '#C3A5A0',
      accent: '#D5A39A', surface: '#302124', border: '#55383B',
      button: '#D5A39A', buttonText: '#281719', control: '#3C292C',
    },
  },
  {
    id: 'midnight-sapphire',
    name: 'Midnight Sapphire',
    description: 'Midnight navy with refined sapphire and champagne.',
    light: {
      background: '#F0F3F8', text: '#17263D', muted: '#718096',
      accent: '#526F9B', surface: '#FFFFFF', border: '#D9E1EC',
      button: '#17263D', buttonText: '#FFFFFF', control: '#E5EBF3',
    },
    dark: {
      background: '#101B2B', text: '#EDF2FA', muted: '#A4B3C8',
      accent: '#D8C08B', surface: '#1C2B40', border: '#344861',
      button: '#D8C08B', buttonText: '#172238', control: '#253650',
    },
  },
  {
    id: 'pearl-white',
    name: 'Pearl White',
    description: 'Clean pearl surfaces with subtle premium details.',
    light: {
      background: '#F9F8F4', text: '#45433F', muted: '#89857D',
      accent: '#B8AA91', surface: '#FFFFFF', border: '#E8E5DE',
      button: '#45433F', buttonText: '#FFFFFF', control: '#F0EEE8',
    },
    dark: {
      background: '#181817', text: '#F5F3ED', muted: '#B5B1A6',
      accent: '#C6B99F', surface: '#252522', border: '#41413C',
      button: '#C6B99F', buttonText: '#24231F', control: '#30302C',
    },
  },
  {
    id: 'mocha-luxe',
    name: 'Mocha Luxe',
    description: 'Rich mocha, coffee brown and creamy neutrals.',
    light: {
      background: '#EDE4D9', text: '#49352B', muted: '#887568',
      accent: '#A77B5A', surface: '#FAF6F0', border: '#DED0C1',
      button: '#49352B', buttonText: '#FFFFFF', control: '#E4D7C9',
    },
    dark: {
      background: '#1C1512', text: '#F2E7DC', muted: '#BBA697',
      accent: '#C39772', surface: '#2A201B', border: '#4D382E',
      button: '#C39772', buttonText: '#251912', control: '#382920',
    },
  },
  {
    id: 'copper-luxe',
    name: 'Copper Luxe',
    description: 'Warm copper, earthy brown and soft ivory.',
    light: {
      background: '#F5EDE3', text: '#68452F', muted: '#987B68',
      accent: '#B8754D', surface: '#FFFAF4', border: '#E7D8C8',
      button: '#68452F', buttonText: '#FFFFFF', control: '#EFE2D4',
    },
    dark: {
      background: '#211711', text: '#F6E9DC', muted: '#BDA28E',
      accent: '#D28B5D', surface: '#30231B', border: '#563C2C',
      button: '#D28B5D', buttonText: '#28180F', control: '#3B2B20',
    },
  },
  {
    id: 'arctic-silver',
    name: 'Arctic Silver',
    description: 'Cool silver, platinum and contemporary luxury.',
    light: {
      background: '#F0F2F4', text: '#303B49', muted: '#788593',
      accent: '#8D9EAD', surface: '#FFFFFF', border: '#D8DEE4',
      button: '#303B49', buttonText: '#FFFFFF', control: '#E5E9ED',
    },
    dark: {
      background: '#151A20', text: '#F0F3F6', muted: '#AAB4BE',
      accent: '#C1CDD7', surface: '#222A32', border: '#414C57',
      button: '#C1CDD7', buttonText: '#202832', control: '#303A44',
    },
  },
  {
    id: 'black-tie',
    name: 'Black Tie',
    description: 'Dramatic dark luxury with elegant champagne highlights.',
    light: {
      background: '#F0ECE6', text: '#211A18', muted: '#796D65',
      accent: '#A88A66', surface: '#FFFFFF', border: '#DDD3C8',
      button: '#211A18', buttonText: '#F5E5CC', control: '#E8E0D7',
    },
    dark: {
      background: '#211A18', text: '#F5E9D8', muted: '#BBAA96',
      accent: '#E4C6A0', surface: '#302522', border: '#554239',
      button: '#E4C6A0', buttonText: '#211A18', control: '#49372F',
    },
  },
  {
    id: 'olive-estate',
    name: 'Olive Estate',
    description: 'Understated olive, heritage and natural sophistication.',
    light: {
      background: '#F3EFE5', text: '#55513E', muted: '#85806A',
      accent: '#9B956B', surface: '#FCFAF4', border: '#E1DDCE',
      button: '#55513E', buttonText: '#FFFFFF', control: '#EAE5D7',
    },
    dark: {
      background: '#1B1C15', text: '#F0EEDF', muted: '#B7B69B',
      accent: '#B9B17C', surface: '#292A20', border: '#484936',
      button: '#B9B17C', buttonText: '#242316', control: '#373829',
    },
  },
]



const SECTIONS = [
  {
    id: 'brand',
    label: 'Brand Settings',
    group: 'General',
    icon: 'palette',
    keywords: 'store name brand identity',
  },
  {
    id: 'theme',
    label: 'Global Theme',
    group: 'General',
    icon: 'sun',
    keywords: 'global background text accent light dark',
  },
  {
  id: 'globalTheme',
  label: 'Luxury Theme Presets',
  group: 'General',
  icon: 'palette',
  keywords: 'preset luxury champagne gold emerald rose platinum',
},
  {
    id: 'navbar',
    label: 'Navbar',
    group: 'Website Sections',
    icon: 'menu',
    keywords: 'header navigation menu logo links',
  },
  {
    id: 'hero',
    label: 'Hero Section',
    group: 'Website Sections',
    icon: 'layout',
    keywords: 'homepage banner heading description',
  },
  {
    id: 'categories',
    label: 'Categories',
    group: 'Website Sections',
    icon: 'layout',
    keywords: 'category collection',
  },
  {
    id: 'products',
    label: 'Products / Shop',
    group: 'Website Sections',
    icon: 'shopping',
    keywords: 'shop product cards listing',
  },
  {
    id: 'productPage',
    label: 'Product Details Template',
    group: 'Website Pages',
    icon: 'file',
    keywords: 'product detail add to cart default template',
  },
  {
    id: 'individualProducts',
    label: 'Individual Product Pages',
    group: 'Website Pages',
    icon: 'shopping',
    keywords: 'individual product custom page separate product design',
  },
  {
    id: 'cart',
    label: 'Cart',
    group: 'Website Pages',
    icon: 'shopping',
    keywords: 'shopping cart quantity checkout',
  },
  {
    id: 'checkout',
    label: 'Checkout',
    group: 'Website Pages',
    icon: 'credit',
    keywords: 'payment form order summary paypal card',
  },
  {
    id: 'testimonials',
    label: 'Customer Feedback',
    group: 'Content',
    icon: 'star',
    keywords: 'reviews testimonials customer rating',
  },
  {
    id: 'faqs',
    label: 'FAQ',
    group: 'Content',
    icon: 'message',
    keywords: 'questions answers help',
  },
  {
    id: 'footer',
    label: 'Footer',
    group: 'Website Sections',
    icon: 'footer',
    keywords: 'footer contact copyright links',
  },
]

function normalizeConfig(saved = {}) {
  const components = {}

  Object.keys(INITIAL_CONFIG.components).forEach((component) => {
    components[component] = {}

    ;['light', 'dark'].forEach((mode) => {
      components[component][mode] = {
        ...INITIAL_CONFIG.components[component][mode],
        ...(saved.components?.[component]?.[mode] || {}),
      }
    })
  })

  return {
    ...INITIAL_CONFIG,
    ...saved,

    hero: {
      ...INITIAL_CONFIG.hero,
      ...(saved.hero || {}),
    },

    theme: {
      light: {
        ...INITIAL_CONFIG.theme.light,
        ...(saved.theme?.light || {}),
      },
      dark: {
        ...INITIAL_CONFIG.theme.dark,
        ...(saved.theme?.dark || {}),
      },
    },

    components,

    productPages: {
      default: {
        light: {
          ...INITIAL_CONFIG.productPages.default.light,
          ...(saved.productPages?.default?.light || {}),
        },
        dark: {
          ...INITIAL_CONFIG.productPages.default.dark,
          ...(saved.productPages?.default?.dark || {}),
        },
      },
      products: saved.productPages?.products || {},
    },

    faqs: Array.isArray(saved.faqs)
      ? saved.faqs
      : INITIAL_CONFIG.faqs,

    testimonials: Array.isArray(saved.testimonials)
      ? saved.testimonials
      : INITIAL_CONFIG.testimonials,
  }
}

function ColorField({ label, value, onChange }) {
  const safeValue = /^#[0-9A-Fa-f]{6}$/.test(value || '')
    ? value
    : '#000000'

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </span>

      <div className="flex items-center gap-3">
        <input
          type="color"
          value={safeValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-14 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
        />

        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
          placeholder="#FFFFFF"
        />
      </div>
    </label>
  )
}

function TextField({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </span>

      <input
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ''}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
      />
    </label>
  )
}

function TextAreaField({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </span>

      <textarea
        rows={3}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ''}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
      />
    </label>
  )
}

function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-5">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        {title}
      </h3>

      {description && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

function SectionIcon({ icon, size = 17 }) {
  const icons = {
    palette: Palette,
    sun: Sun,
    menu: Menu,
    layout: LayoutDashboard,
    shopping: ShoppingBag,
    file: FileText,
    credit: CreditCard,
    star: Star,
    message: MessageSquare,
    footer: PanelBottom,
  }

  const Icon = icons[icon] || LayoutDashboard

  return <Icon size={size} />
}

export default function WebsiteBuilder() {
  const [config, setConfig] = useState(() => normalizeConfig())
  const [products, setProducts] = useState([])
  const [selectedProductId, setSelectedProductId] = useState('')

  const [loading, setLoading] = useState(true)
  const [productsLoading, setProductsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [previewTheme, setPreviewTheme] = useState('light')
  const [selectedSection, setSelectedSection] = useState('hero')
  const [search, setSearch] = useState('')
  const [previewSize, setPreviewSize] = useState('desktop')

  useEffect(() => {
    loadConfiguration()
    loadProducts()
  }, [])

  async function loadConfiguration() {
    setLoading(true)
    setError('')

    try {
      const { data: draft, error: draftError } = await supabase
        .from('website_builder_drafts')
        .select('config')
        .eq('site_key', 'default')
        .maybeSingle()

      if (draftError) throw draftError

      if (draft?.config) {
        setConfig(normalizeConfig(draft.config))
      } else {
        const { data: published, error: publishedError } = await supabase
          .from('website_builder_published')
          .select('config')
          .eq('site_key', 'default')
          .maybeSingle()

        if (publishedError) throw publishedError

        setConfig(normalizeConfig(published?.config || {}))
      }
    } catch (err) {
      setError(err.message || 'Unable to load builder configuration.')
    } finally {
      setLoading(false)
    }
  }

  async function loadProducts() {
    setProductsLoading(true)

    try {
      const { data, error: productsError } = await supabase
        .from('products')
        .select(`
          id,
          name,
          slug,
          description,
          price,
          sale_price,
          stock,
          benefits,
          product_images (
            id,
            image_url,
            display_order
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (productsError) throw productsError

      const formattedProducts = (data || []).map((product) => ({
        ...product,
        product_images: (product.product_images || []).sort(
          (a, b) => (a.display_order || 0) - (b.display_order || 0)
        ),
      }))

      setProducts(formattedProducts)

      if (formattedProducts.length > 0) {
        setSelectedProductId(String(formattedProducts[0].id))
      }
    } catch (err) {
      setError((current) =>
        current
          ? `${current} | Products: ${err.message}`
          : `Unable to load products: ${err.message}`
      )
    } finally {
      setProductsLoading(false)
    }
  }

  function updateConfig(field, value) {
    setConfig((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function updateHero(field, value) {
    setConfig((current) => ({
      ...current,
      hero: {
        ...current.hero,
        [field]: value,
      },
    }))
  }

  function updateTheme(mode, field, value) {
    setConfig((current) => ({
      ...current,
      theme: {
        ...current.theme,
        [mode]: {
          ...current.theme[mode],
          [field]: value,
        },
      },
    }))
  }



function applyGlobalTheme(presetId) {
  const preset = GLOBAL_THEME_PRESETS.find(
    (item) => item.id === presetId
  )

  if (!preset) return

  if (
    !window.confirm(
      `Apply ${preset.name} across your entire store? This will replace existing color customizations.`
    )
  ) {
    return
  }

  setConfig((current) => {
    const next = structuredClone(current)

    ;['light', 'dark'].forEach((mode) => {
      const colors = preset[mode]

      next.theme[mode] = {
        ...next.theme[mode],
        background: colors.background,
        text: colors.text,
        accent: colors.accent,
      }

      const componentColors = {
        button: {
          background: colors.button,
          text: colors.buttonText,
          hoverBackground: colors.accent,
          hoverText: colors.buttonText,
        },
        navbar: {
          background: colors.surface,
          text: colors.text,
          link: colors.muted,
          icon: colors.text,
          badgeBackground: colors.accent,
          badgeText: colors.buttonText,
          border: colors.border,
        },
        footer: {
          background: colors.surface,
          text: colors.muted,
          heading: colors.text,
          link: colors.muted,
          icon: colors.accent,
          border: colors.border,
        },
        cart: {
          background: colors.background,
          text: colors.text,
          muted: colors.muted,
          card: colors.surface,
          border: colors.border,
          buttonBackground: colors.button,
          buttonText: colors.buttonText,
          buttonHover: colors.accent,
          buttonHoverText: colors.buttonText,
          controlBackground: colors.control,
        },
        checkout: {
          background: colors.background,
          text: colors.text,
          muted: colors.muted,
          card: colors.surface,
          border: colors.border,
          inputBackground: colors.control,
          inputText: colors.text,
          inputBorder: colors.border,
          paymentBackground: colors.control,
          summaryBackground: colors.surface,
          buttonBackground: colors.button,
          buttonText: colors.buttonText,
          buttonHover: colors.accent,
          buttonHoverText: colors.buttonText,
        },
        products: {
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          muted: colors.muted,
          border: colors.border,
          price: colors.accent,
        },
        productPage: {
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          muted: colors.muted,
          border: colors.border,
          buttonBackground: colors.button,
          buttonText: colors.buttonText,
        },
        categories: {
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          muted: colors.muted,
          border: colors.border,
        },
      }

      Object.entries(componentColors).forEach(([component, values]) => {
        next.components[component][mode] = {
          ...next.components[component][mode],
          ...values,
        }
      })

      next.productPages.default[mode] = {
        ...next.productPages.default[mode],
        pageBackground: colors.background,
        text: colors.text,
        muted: colors.muted,
        accent: colors.accent,
        imageBackground: colors.control,
        cardBackground: colors.surface,
        border: colors.border,
        buttonBackground: colors.button,
        buttonText: colors.buttonText,
        buttonHover: colors.accent,
        buttonHoverText: colors.buttonText,
        controlBackground: colors.control,
      }

      Object.keys(next.productPages.products || {}).forEach((productId) => {
        const productStyle = next.productPages.products[productId][mode]

        if (!productStyle) return

        next.productPages.products[productId][mode] = {
          ...productStyle,
          pageBackground: colors.background,
          text: colors.text,
          muted: colors.muted,
          accent: colors.accent,
          imageBackground: colors.control,
          cardBackground: colors.surface,
          border: colors.border,
          buttonBackground: colors.button,
          buttonText: colors.buttonText,
          buttonHover: colors.accent,
          buttonHoverText: colors.buttonText,
          controlBackground: colors.control,
        }
      })
    })

    next.activeThemePreset = presetId

    return next
  })

  setMessage(`${preset.name} applied. Save Draft or Publish to keep your changes.`)
  setError('')
}


  function updateComponent(component, mode, field, value) {
    setConfig((current) => ({
      ...current,
      components: {
        ...current.components,
        [component]: {
          ...current.components[component],
          [mode]: {
            ...current.components[component][mode],
            [field]: value,
          },
        },
      },
    }))
  }

  function updateDefaultProductStyle(mode, field, value) {
    setConfig((current) => ({
      ...current,
      productPages: {
        ...current.productPages,
        default: {
          ...current.productPages.default,
          [mode]: {
            ...current.productPages.default[mode],
            [field]: value,
          },
        },
      },
    }))
  }

  function updateProductPageStyle(productId, mode, field, value) {
    setConfig((current) => {
      const productPages = current.productPages || {
        default: INITIAL_CONFIG.productPages.default,
        products: {},
      }

      const currentProduct = productPages.products[productId] || {}

      const currentMode =
        currentProduct[mode] ||
        productPages.default[mode]

      return {
        ...current,
        productPages: {
          ...productPages,
          products: {
            ...productPages.products,
            [productId]: {
              ...currentProduct,
              [mode]: {
                ...currentMode,
                [field]: value,
              },
            },
          },
        },
      }
    })
  }

  function resetProductStyle(productId) {
    if (!window.confirm('Reset this product to the default product page design?')) {
      return
    }

    setConfig((current) => {
      const nextProducts = { ...current.productPages.products }
      delete nextProducts[productId]

      return {
        ...current,
        productPages: {
          ...current.productPages,
          products: nextProducts,
        },
      }
    })
  }

  function updateFAQ(id, field, value) {
    setConfig((current) => ({
      ...current,
      faqs: current.faqs.map((faq) =>
        faq.id === id ? { ...faq, [field]: value } : faq
      ),
    }))
  }

  function addFAQ() {
    setConfig((current) => ({
      ...current,
      faqs: [
        ...current.faqs,
        {
          id: `faq-${Date.now()}`,
          question: '',
          answer: '',
          visible: true,
        },
      ],
    }))
  }

  function deleteFAQ(id) {
    if (!window.confirm('Delete this FAQ?')) return

    setConfig((current) => ({
      ...current,
      faqs: current.faqs.filter((faq) => faq.id !== id),
    }))
  }

  function updateTestimonial(id, field, value) {
    setConfig((current) => ({
      ...current,
      testimonials: current.testimonials.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  function addTestimonial() {
    setConfig((current) => ({
      ...current,
      testimonials: [
        ...current.testimonials,
        {
          id: `review-${Date.now()}`,
          name: '',
          location: '',
          review: '',
          rating: 5,
          initials: '',
          visible: true,
        },
      ],
    }))
  }

  function deleteTestimonial(id) {
    if (!window.confirm('Delete this feedback card?')) return

    setConfig((current) => ({
      ...current,
      testimonials: current.testimonials.filter(
        (item) => item.id !== id
      ),
    }))
  }

  async function saveDraft() {
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const { error: saveError } = await supabase
        .from('website_builder_drafts')
        .upsert(
          {
            site_key: 'default',
            config,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'site_key' }
        )

      if (saveError) throw saveError

      setMessage('Draft saved successfully.')
    } catch (err) {
      setError(err.message || 'Unable to save draft.')
    } finally {
      setSaving(false)
    }
  }

  async function publishWebsite() {
    setPublishing(true)
    setMessage('')
    setError('')

    try {
      const now = new Date().toISOString()

      const { error: publishError } = await supabase
        .from('website_builder_published')
        .upsert(
          {
            site_key: 'default',
            config,
            published_at: now,
          },
          { onConflict: 'site_key' }
        )

      if (publishError) throw publishError

      const { error: revisionError } = await supabase
        .from('website_builder_revisions')
        .insert({
          site_key: 'default',
          config,
          published_at: now,
        })

      if (revisionError) {
        console.error('Revision history error:', revisionError)
        setMessage(
          'Website published, but revision history could not be saved.'
        )
      } else {
        setMessage('Website configuration published successfully.')
      }

      const { error: draftError } = await supabase
        .from('website_builder_drafts')
        .upsert(
          {
            site_key: 'default',
            config,
            updated_at: now,
          },
          { onConflict: 'site_key' }
        )

      if (draftError) {
        console.error('Draft sync error:', draftError)
      }
    } catch (err) {
      setError(err.message || 'Unable to publish configuration.')
    } finally {
      setPublishing(false)
    }
  }

  function resetEditor() {
    if (!window.confirm('Reset editor to the default configuration?')) {
      return
    }

    setConfig(normalizeConfig())
    setMessage('Editor reset. Save or publish to apply these defaults.')
    setError('')
  }

  const filteredSections = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return SECTIONS

    return SECTIONS.filter((section) =>
      `${section.label} ${section.group} ${section.keywords}`
        .toLowerCase()
        .includes(term)
    )
  }, [search])

  const selected = SECTIONS.find(
    (section) => section.id === selectedSection
  )

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle
          className="animate-spin text-[#B49A72]"
          size={32}
        />
      </div>
    )
  }

  function renderColorSettings(component) {
    const fields = COMPONENT_FIELDS[component]

    if (!fields) return null

    return (
      <div className="space-y-6">
        {['light', 'dark'].map((mode) => (
          <div
            key={mode}
            className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
          >
            <div className="flex items-center gap-2">
              {mode === 'light' ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}

              <h4 className="font-semibold capitalize text-gray-900 dark:text-white">
                {mode} Theme
              </h4>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(([field, label]) => (
                <ColorField
                  key={`${mode}-${field}`}
                  label={label}
                  value={config.components[component][mode][field]}
                  onChange={(value) =>
                    updateComponent(component, mode, field, value)
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  function renderDefaultProductSettings() {
    return (
      <div className="space-y-6">
        <SectionTitle
          title="Product Details Template"
          description="These colors apply to product pages that do not have their own custom design."
        />

        {['light', 'dark'].map((mode) => (
          <div
            key={mode}
            className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
          >
            <h4 className="flex items-center gap-2 font-semibold capitalize text-gray-900 dark:text-white">
              {mode === 'light' ? <Sun size={17} /> : <Moon size={17} />}
              {mode} Theme
            </h4>

            <div className="grid gap-4 sm:grid-cols-2">
              {PRODUCT_PAGE_FIELDS.map(([field, label]) => (
                <ColorField
                  key={`${mode}-${field}`}
                  label={label}
                  value={config.productPages.default[mode][field]}
                  onChange={(value) =>
                    updateDefaultProductStyle(mode, field, value)
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  function renderIndividualProductSettings() {
    const selectedProduct = products.find(
      (product) => String(product.id) === String(selectedProductId)
    )

    const productStyle =
      config.productPages.products[selectedProductId] || {}

    return (
      <div className="space-y-6">
        <SectionTitle
          title="Individual Product Pages"
          description="Select a product to give it its own independent design."
        />

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Product
          </span>

          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
          >
            <option value="">
              Select a product
            </option>

            {products.map((product) => (
              <option key={product.id} value={String(product.id)}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        {productsLoading && (
          <p className="text-sm text-gray-500">
            Loading products...
          </p>
        )}

        {!productsLoading && products.length === 0 && (
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            No active products found. Add products in your Products section first.
          </div>
        )}

        {selectedProduct && (
          <>
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {selectedProduct.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Product-specific appearance settings
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => resetProductStyle(selectedProductId)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 dark:border-gray-700 dark:text-gray-300"
                  title="Reset product design"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            {['light', 'dark'].map((mode) => (
              <div
                key={mode}
                className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
              >
                <h4 className="flex items-center gap-2 font-semibold capitalize text-gray-900 dark:text-white">
                  {mode === 'light' ? <Sun size={17} /> : <Moon size={17} />}
                  {mode} Theme
                </h4>

                <p className="text-xs text-gray-500">
                  Agar koi color customize nahi kiya gaya, default template ka color use hoga.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  {PRODUCT_PAGE_FIELDS.map(([field, label]) => (
                    <ColorField
                      key={`${mode}-${field}`}
                      label={label}
                      value={
                        productStyle[mode]?.[field] ??
                        config.productPages.default[mode][field]
                      }
                      onChange={(value) =>
                        updateProductPageStyle(
                          selectedProductId,
                          mode,
                          field,
                          value
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    )
  }

  function renderEditor() {
    switch (selectedSection) {
      case 'brand':
        return (
          <>
            <SectionTitle
              title="Brand Settings"
              description="Manage your store identity."
            />

            <TextField
              label="Store Name"
              value={config.brandName}
              onChange={(value) => updateConfig('brandName', value)}
              placeholder="MyStore"
            />
          </>
        )

      
      case 'theme':
        return (
          <>
            <SectionTitle
              title="Global Theme"
              description="Set the main website colors for each appearance mode."
            />

            {['light', 'dark'].map((mode) => (
              <div
                key={mode}
                className="mb-6 space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
              >
                <h4 className="font-semibold capitalize text-gray-900 dark:text-white">
                  {mode} Theme
                </h4>

                {[
                  ['background', 'Website Background'],
                  ['text', 'Main Text'],
                  ['accent', 'Accent Color'],
                ].map(([field, label]) => (
                  <ColorField
                    key={field}
                    label={label}
                    value={config.theme[mode][field]}
                    onChange={(value) =>
                      updateTheme(mode, field, value)
                    }
                  />
                ))}
              </div>
            ))}
          </>
        )

      case 'globalTheme':
        return (
          <div className="space-y-5">
            <SectionTitle
              title="Luxury Theme Collection"
              description="Choose a premium color identity for your entire store. Each preset includes Light and Dark modes."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {GLOBAL_THEME_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  className={`overflow-hidden rounded-2xl border ${
                    config.activeThemePreset === preset.id
                      ? 'border-[#B49A72] ring-2 ring-[#B49A72]/30'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <div className="grid grid-cols-2">
                    {['light', 'dark'].map((mode) => (
                      <div
                        key={mode}
                        className="space-y-3 p-3"
                        style={{
                          backgroundColor: preset[mode].background,
                          color: preset[mode].text,
                        }}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-widest">
                          {mode}
                        </p>

                        <div
                          className="h-12 rounded-lg"
                          style={{
                            backgroundColor: preset[mode].surface,
                            border: `1px solid ${preset[mode].border}`,
                          }}
                        />

                        <div className="flex gap-1.5">
                          {[
                            preset[mode].accent,
                            preset[mode].button,
                            preset[mode].surface,
                          ].map((color, index) => (
                            <span
                              key={index}
                              className="h-6 flex-1 rounded-md border border-black/10"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>

                        <div
                          className="rounded-lg px-2 py-2 text-center text-[10px] font-semibold"
                          style={{
                            backgroundColor: preset[mode].button,
                            color: preset[mode].buttonText,
                          }}
                        >
                          Shop Now
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 bg-white p-4 dark:bg-[#202126]">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">
                        {preset.name}
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {preset.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => applyGlobalTheme(preset.id)}
                      className="w-full rounded-xl bg-[#29251F] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                    >
                      {config.activeThemePreset === preset.id
                        ? 'Apply Again'
                        : 'Apply Theme'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'hero':

        return (
          <>
            <SectionTitle
              title="Hero Section"
              description="Edit your homepage's main banner content."
            />

            <div className="space-y-4">
              <TextField
                label="Hero Heading"
                value={config.hero.title}
                onChange={(value) => updateHero('title', value)}
              />

              <TextAreaField
                label="Hero Description"
                value={config.hero.description}
                onChange={(value) => updateHero('description', value)}
              />

              <TextField
                label="Button Text"
                value={config.hero.buttonText}
                onChange={(value) => updateHero('buttonText', value)}
              />
            </div>
          </>
        )

      case 'navbar':
      case 'footer':
      case 'button':
      case 'products':
      case 'categories':
      case 'cart':
      case 'checkout':
        return (
          <>
            <SectionTitle
              title={selected.label}
              description={`Customize ${selected.label.toLowerCase()} colors independently for Light and Dark themes.`}
            />

            {renderColorSettings(selectedSection)}
          </>
        )

      case 'productPage':
        return renderDefaultProductSettings()

      case 'individualProducts':
        return renderIndividualProductSettings()

      case 'faqs':
        return (
          <>
            <SectionTitle
              title="FAQ Manager"
              description="Manage the questions and answers displayed on your homepage."
              action={
                <button
                  type="button"
                  onClick={addFAQ}
                  className="flex items-center gap-2 rounded-xl bg-[#29251F] px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-black"
                >
                  <Plus size={16} />
                  Add FAQ
                </button>
              }
            />

            <div className="space-y-4">
              {config.faqs.map((faq, index) => (
                <div
                  key={faq.id}
                  className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      FAQ #{index + 1}
                    </h4>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateFAQ(faq.id, 'visible', !faq.visible)
                        }
                        className="rounded-lg border p-2 dark:border-gray-700"
                        title="Show or hide"
                      >
                        {faq.visible ? (
                          <Eye size={17} />
                        ) : (
                          <EyeOff size={17} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteFAQ(faq.id)}
                        className="rounded-lg border border-red-200 p-2 text-red-600"
                        title="Delete FAQ"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <TextField
                    label="Question"
                    value={faq.question}
                    onChange={(value) =>
                      updateFAQ(faq.id, 'question', value)
                    }
                    placeholder="Type your question"
                  />

                  <TextAreaField
                    label="Answer"
                    value={faq.answer}
                    onChange={(value) =>
                      updateFAQ(faq.id, 'answer', value)
                    }
                    placeholder="Type your answer"
                  />

                  <p className="text-xs text-gray-500">
                    {faq.visible
                      ? 'Visible on homepage'
                      : 'Hidden from homepage'}
                  </p>
                </div>
              ))}

              {config.faqs.length === 0 && (
                <p className="text-sm text-gray-500">
                  No FAQs yet.
                </p>
              )}
            </div>
          </>
        )

      case 'testimonials':
        return (
          <>
            <SectionTitle
              title="Customer Feedback"
              description="Manage your homepage customer feedback cards."
              action={
                <button
                  type="button"
                  onClick={addTestimonial}
                  className="flex items-center gap-2 rounded-xl bg-[#29251F] px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-black"
                >
                  <Plus size={16} />
                  Add Feedback
                </button>
              }
            />

            <p className="mb-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              These are editable sample testimonials. Replace them with genuine customer feedback before presenting them as real reviews.
            </p>

            <div className="space-y-4">
              {config.testimonials.map((item, index) => (
                <div
                  key={item.id}
                  className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      Feedback #{index + 1}
                    </h4>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateTestimonial(
                            item.id,
                            'visible',
                            !item.visible
                          )
                        }
                        className="rounded-lg border p-2 dark:border-gray-700"
                        title="Show or hide"
                      >
                        {item.visible ? (
                          <Eye size={17} />
                        ) : (
                          <EyeOff size={17} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteTestimonial(item.id)}
                        className="rounded-lg border border-red-200 p-2 text-red-600"
                        title="Delete feedback"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <TextField
                    label="Customer Name"
                    value={item.name}
                    onChange={(value) =>
                      updateTestimonial(item.id, 'name', value)
                    }
                  />

                  <TextField
                    label="Location"
                    value={item.location}
                    onChange={(value) =>
                      updateTestimonial(item.id, 'location', value)
                    }
                  />

                  <TextAreaField
                    label="Feedback / Review"
                    value={item.review}
                    onChange={(value) =>
                      updateTestimonial(item.id, 'review', value)
                    }
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField
                      label="Initials / Avatar Text"
                      value={item.initials}
                      onChange={(value) =>
                        updateTestimonial(item.id, 'initials', value)
                      }
                    />

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Star Rating
                      </span>

                      <select
                        value={item.rating}
                        onChange={(e) =>
                          updateTestimonial(
                            item.id,
                            'rating',
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
                      >
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <option key={rating} value={rating}>
                            {rating} Stars
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <p className="flex items-center gap-1 text-amber-500">
                    {Array.from({
                      length: item.rating || 0,
                    }).map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        fill="currentColor"
                      />
                    ))}

                    <span className="ml-2 text-xs text-gray-500">
                      {item.visible
                        ? 'Visible on homepage'
                        : 'Hidden from homepage'}
                    </span>
                  </p>
                </div>
              ))}

              {config.testimonials.length === 0 && (
                <p className="text-sm text-gray-500">
                  No feedback cards yet.
                </p>
              )}
            </div>
          </>
        )

      default:
        return (
          <p className="text-sm text-gray-500">
            Select a section to edit.
          </p>
        )
    }
  }

  function renderPreview() {
    const mode = previewTheme
    const theme = config.theme[mode]
    const navbar = config.components.navbar[mode]
    const footer = config.components.footer[mode]
    const button = config.components.button[mode]
    const component = config.components[selectedSection]?.[mode]

    const pageStyle = {
      backgroundColor: theme.background,
      color: theme.text,
    }

    const previewButtonStyle = {
      backgroundColor: button.background,
      color: button.text,
    }

    const selectedProduct = products.find(
      (product) => String(product.id) === String(selectedProductId)
    )

    const individualProductAppearance = selectedProduct
      ? {
          ...config.productPages.default[mode],
          ...(config.productPages.products[selectedProductId]?.[mode] || {}),
        }
      : null

    return (
      <div
        className={`mx-auto overflow-hidden rounded-xl border shadow-sm transition-all ${
          previewSize === 'mobile'
            ? 'max-w-[360px]'
            : previewSize === 'tablet'
              ? 'max-w-[650px]'
              : 'max-w-full'
        }`}
        style={pageStyle}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-4"
          style={{
            backgroundColor: navbar.background,
            color: navbar.text,
            borderColor: navbar.border,
          }}
        >
          <span className="font-extrabold">
            {config.brandName}
          </span>

          <div
            className="flex items-center gap-3 text-xs"
            style={{ color: navbar.link }}
          >
            <span>Home</span>
            <span>Shop</span>
            <span>Cart</span>
          </div>
        </div>

        {selectedSection === 'hero' && (
          <div className="flex min-h-[310px] flex-col items-center justify-center px-6 py-12 text-center">
            <p
              className="mb-3 text-xs font-semibold uppercase tracking-widest"
              style={{ color: theme.accent }}
            >
              Welcome to {config.brandName}
            </p>

            <h2 className="max-w-lg text-3xl font-bold sm:text-4xl">
              {config.hero.title}
            </h2>

            <p className="mt-4 max-w-md text-sm leading-6 opacity-70">
              {config.hero.description}
            </p>

            <button
              className="mt-7 rounded-full px-7 py-3 text-sm font-semibold"
              style={previewButtonStyle}
            >
              {config.hero.buttonText}
            </button>
          </div>
        )}

        {selectedSection === 'brand' && (
          <div className="p-10 text-center">
            <h2 className="text-3xl font-bold">
              {config.brandName}
            </h2>
            <p className="mt-3 text-sm opacity-60">
              Your store brand identity preview
            </p>
          </div>
        )}

        {selectedSection === 'theme' && (
          <div className="space-y-4 p-8">
            <h2 className="text-2xl font-bold">
              Theme Preview
            </h2>
            <p className="opacity-70">
              Main website background, text and accent colors.
            </p>
            <button
              className="rounded-full px-6 py-3"
              style={{
                backgroundColor: theme.accent,
                color: '#FFFFFF',
              }}
            >
              Accent Example
            </button>
          </div>
        )}

        {selectedSection === 'navbar' && (
          <div
            className="p-8 text-center"
            style={{
              backgroundColor: navbar.background,
              color: navbar.text,
            }}
          >
            <h2 className="text-2xl font-bold">
              Navigation Preview
            </h2>

            <p
              className="mt-3 text-sm"
              style={{ color: navbar.link }}
            >
              Home　 Shop　 FAQ　 Contact
            </p>

            <div
              className="mt-5 inline-flex rounded-full px-4 py-2 text-sm"
              style={{
                backgroundColor: navbar.badgeBackground,
                color: navbar.badgeText,
              }}
            >
              Cart · 2
            </div>
          </div>
        )}

        {selectedSection === 'footer' && (
          <div
            className="p-8"
            style={{
              backgroundColor: footer.background,
              color: footer.text,
            }}
          >
            <h2
              className="text-xl font-bold"
              style={{ color: footer.heading }}
            >
              {config.brandName}
            </h2>

            <p className="mt-3 text-sm">
              Quality products for everyday life.
            </p>

            <div
              className="mt-5 flex flex-wrap gap-4 text-sm"
              style={{ color: footer.link }}
            >
              About　 Contact　 FAQ　 Privacy Policy
            </div>

            <div
              className="mt-6 border-t pt-4 text-xs"
              style={{ borderColor: footer.border }}
            >
              © {new Date().getFullYear()} {config.brandName}
            </div>
          </div>
        )}

        {['products', 'categories', 'productPage', 'cart', 'checkout'].includes(
          selectedSection
        ) && (
          <div
            className="space-y-5 p-5 sm:p-7"
            style={{
              backgroundColor: component?.background || theme.background,
            }}
          >
            <h2 className="text-2xl font-bold">
              {selectedSection === 'products'
                ? 'Shop Our Products'
                : selectedSection === 'categories'
                  ? 'Shop by Category'
                  : selectedSection === 'productPage'
                    ? 'Product Details'
                    : selectedSection === 'cart'
                      ? 'Your Shopping Cart'
                      : 'Secure Checkout'}
            </h2>

            {selectedSection === 'products' && (
              <div className="grid grid-cols-2 gap-3">
                {['Featured Product', 'Popular Product'].map((name) => (
                  <div
                    key={name}
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: component.card,
                      borderColor: component.border,
                      color: component.text,
                    }}
                  >
                    <div
                      className="mb-3 flex aspect-square items-center justify-center rounded-lg"
                      style={{ backgroundColor: theme.accent + '30' }}
                    >
                      <ShoppingBag size={32} />
                    </div>

                    <p className="text-sm font-semibold">
                      {name}
                    </p>

                    <p
                      className="mt-1 text-sm"
                      style={{ color: component.price }}
                    >
                      $49.00
                    </p>
                  </div>
                ))}
              </div>
            )}

            {selectedSection === 'categories' && (
              <div className="grid grid-cols-2 gap-3">
                {['New Arrivals', 'Best Sellers'].map((name) => (
                  <div
                    key={name}
                    className="rounded-xl border p-6 text-center"
                    style={{
                      backgroundColor: component.card,
                      borderColor: component.border,
                      color: component.text,
                    }}
                  >
                    <ShoppingBag className="mx-auto mb-3" />
                    <p className="font-semibold">{name}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedSection === 'productPage' && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div
                  className="flex min-h-44 items-center justify-center rounded-xl"
                  style={{ backgroundColor: component.card }}
                >
                  <ShoppingBag size={45} />
                </div>

                <div>
                  <h3
                    className="text-xl font-bold"
                    style={{ color: component.text }}
                  >
                    Sample Product
                  </h3>

                  <p
                    className="mt-2 text-sm"
                    style={{ color: component.muted }}
                  >
                    Product description and details appear here.
                  </p>

                  <p className="mt-4 text-xl font-bold">
                    $49.00
                  </p>

                  <button
                    className="mt-5 rounded-full px-5 py-3 text-sm font-semibold"
                    style={{
                      backgroundColor: component.buttonBackground,
                      color: component.buttonText,
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            )}

            {selectedSection === 'cart' && (
              <div
                className="rounded-xl border p-4"
                style={{
                  backgroundColor: component.card,
                  borderColor: component.border,
                  color: component.text,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Sample Product</p>
                    <p
                      className="mt-1 text-xs"
                      style={{ color: component.muted }}
                    >
                      Quantity: 1
                    </p>
                  </div>
                  <strong>$49.00</strong>
                </div>

                <div
                  className="mt-5 border-t pt-4"
                  style={{ borderColor: component.border }}
                >
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>$49.00</span>
                  </div>

                  <button
                    className="mt-4 w-full rounded-full px-4 py-3 text-sm font-semibold"
                    style={{
                      backgroundColor: component.buttonBackground,
                      color: component.buttonText,
                    }}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            )}

            {selectedSection === 'checkout' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div
                  className="space-y-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: component.card,
                    borderColor: component.border,
                  }}
                >
                  <h3
                    className="font-bold"
                    style={{ color: component.text }}
                  >
                    Customer Information
                  </h3>

                  {[
                    'Full Name',
                    'Email Address',
                    'Phone Number',
                    'Street Address',
                  ].map((label) => (
                    <div key={label}>
                      <p
                        className="mb-1 text-xs"
                        style={{ color: component.muted }}
                      >
                        {label}
                      </p>

                      <div
                        className="rounded-lg border px-3 py-3 text-xs"
                        style={{
                          backgroundColor: component.inputBackground,
                          color: component.inputText,
                          borderColor: component.inputBorder,
                        }}
                      >
                        Enter {label.toLowerCase()}
                      </div>
                    </div>
                  ))}

                  <div
                    className="rounded-lg border p-3 text-xs"
                    style={{
                      backgroundColor: component.paymentBackground,
                      borderColor: component.border,
                      color: component.text,
                    }}
                  >
                    Debit / Credit Card · Powered by PayPal
                  </div>

                  <button
                    className="w-full rounded-full px-4 py-3 text-sm font-semibold"
                    style={{
                      backgroundColor: component.buttonBackground,
                      color: component.buttonText,
                    }}
                  >
                    Pay Now $49.00
                  </button>
                </div>

                <div
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: component.summaryBackground,
                    borderColor: component.border,
                    color: component.text,
                  }}
                >
                  <h3 className="font-bold">Order Summary</h3>

                  <div className="mt-5 flex justify-between text-sm">
                    <span>Sample Product</span>
                    <span>$49.00</span>
                  </div>

                  <div
                    className="mt-5 border-t pt-4"
                    style={{ borderColor: component.border }}
                  >
                    <div className="flex justify-between font-bold">
                      <span>Total</span>
                      <span>$49.00</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {selectedSection === 'individualProducts' && (
          <div className="p-4 sm:p-6">
            {productsLoading ? (
              <div className="py-10 text-center text-sm text-gray-500">
                Loading products...
              </div>
            ) : selectedProduct && individualProductAppearance ? (
              <ProductDetailsPreview
                product={selectedProduct}
                appearance={individualProductAppearance}
                theme={mode}
              />
            ) : (
              <div className="py-10 text-center text-sm opacity-70">
                Select a product to preview its page.
              </div>
            )}
          </div>
        )}

        {selectedSection === 'faqs' && (
          <div className="space-y-3 p-6">
            <h2 className="mb-4 text-center text-2xl font-bold">
              Frequently Asked Questions
            </h2>

            {config.faqs
              .filter((faq) => faq.visible)
              .slice(0, 5)
              .map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-xl border border-current/10 p-4"
                >
                  <p className="font-semibold">
                    {faq.question || 'Your question'}
                  </p>

                  <p className="mt-2 text-sm opacity-70">
                    {faq.answer || 'Your answer'}
                  </p>
                </div>
              ))}
          </div>
        )}

        {selectedSection === 'testimonials' && (
          <div className="space-y-3 p-6">
            <h2 className="mb-4 text-center text-2xl font-bold">
              Customer Feedback
            </h2>

            {config.testimonials
              .filter((item) => item.visible)
              .slice(0, 4)
              .map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-current/10 p-4"
                >
                  <p className="font-semibold">
                    {item.name || 'Customer Name'}
                  </p>

                  <p className="text-xs opacity-60">
                    {item.location}
                  </p>

                  <p className="mt-3 text-sm opacity-80">
                    {item.review}
                  </p>

                  <p className="mt-2 text-amber-500">
                    {'★'.repeat(item.rating || 0)}
                  </p>
                </div>
              ))}
          </div>
        )}

        <div
          className="border-t px-5 py-5 text-center text-xs"
          style={{
            backgroundColor: footer.background,
            color: footer.text,
            borderColor: footer.border,
          }}
        >
          © {new Date().getFullYear()} {config.brandName}. All rights reserved.
        </div>
      </div>
    )
  }

  const previewWidth =
    previewSize === 'mobile'
      ? 'max-w-[360px]'
      : previewSize === 'tablet'
        ? 'max-w-[650px]'
        : 'max-w-full'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#29251F] dark:text-white">
            Website Builder
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Edit one section at a time and preview your changes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetEditor}
            className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold dark:border-gray-700 dark:text-white"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            onClick={saveDraft}
            disabled={saving || publishing}
            className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm font-semibold text-gray-800 disabled:opacity-50 dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
          >
            {saving ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            Save Draft
          </button>

          <button
            type="button"
            onClick={publishWebsite}
            disabled={saving || publishing}
            className="flex items-center gap-2 rounded-xl bg-[#29251F] px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {publishing ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Globe size={16} />
            )}
            Publish
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[230px_minmax(300px,0.9fr)_minmax(350px,1.1fr)]">
        <aside className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-[#202126]">
          <div className="mb-3 px-2">
            <h3 className="font-bold text-gray-900 dark:text-white">
              Sections
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Choose what you want to edit.
            </p>
          </div>

          <div className="relative mb-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sections..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#B49A72] dark:border-gray-700 dark:bg-[#292B30] dark:text-white"
            />
          </div>

          <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
            {[
              'General',
              'Website Sections',
              'Website Pages',
              'Content',
            ].map((group) => {
              const items = filteredSections.filter(
                (item) => item.group === group
              )

              if (!items.length) return null

              return (
                <div key={group}>
                  <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    {group}
                  </p>

                  <div className="space-y-1">
                    {items.map((item) => {
                      const active = selectedSection === item.id

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedSection(item.id)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                            active
                              ? 'bg-[#29251F] font-semibold text-white dark:bg-white dark:text-black'
                              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#292B30]'
                          }`}
                        >
                          <SectionIcon icon={item.icon} />

                          <span className="flex-1">
                            {item.label}
                          </span>

                          {active && <ChevronRight size={15} />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            {filteredSections.length === 0 && (
              <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-[#292B30]">
                No matching sections found.
              </p>
            )}
          </div>
        </aside>

        <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-[#202126]">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-gray-100 pb-4 dark:border-gray-700">
            <div>
              <p className="text-xs font-medium text-gray-400">
                CURRENT SECTION
              </p>

              <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {selected?.label}
              </h3>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600 dark:bg-[#292B30] dark:text-gray-300">
              Editing
            </span>
          </div>

          <div className="max-h-[72vh] overflow-y-auto pr-1">
            {renderEditor()}
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-[#202126]">
          <div className="sticky top-0 z-10 mb-4 space-y-3 bg-white pb-3 dark:bg-[#202126]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Monitor size={18} className="text-gray-500" />

                <h3 className="font-bold text-gray-900 dark:text-white">
                  Live Preview
                </h3>
              </div>

              <div className="flex rounded-lg bg-gray-100 p-1 dark:bg-[#292B30]">
                {['light', 'dark'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewTheme(mode)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                      previewTheme === mode
                        ? 'bg-white text-gray-900 shadow dark:bg-[#454851] dark:text-white'
                        : 'text-gray-500'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                Preview: {selected?.label}
              </p>

              <div className="flex rounded-lg bg-gray-100 p-1 dark:bg-[#292B30]">
                {[
                  ['desktop', Monitor],
                  ['tablet', Tablet],
                  ['mobile', Smartphone],
                ].map(([size, Icon]) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPreviewSize(size)}
                    title={`${size} preview`}
                    className={`rounded-md p-2 ${
                      previewSize === size
                        ? 'bg-white text-gray-900 shadow dark:bg-[#454851] dark:text-white'
                        : 'text-gray-500'
                    }`}
                  >
                    <Icon size={15} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl bg-gray-100 p-2 dark:bg-[#15161A]">
            <div className={previewWidth}>
              {renderPreview()}
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
            Preview updates as you edit. Save Draft stores your changes privately; Publish sends the configuration to the storefront.
          </p>
        </section>
      </div>
    </div>
  )
}
