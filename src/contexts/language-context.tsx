'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

type Language = 'en' | 'es'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Diccionario de traducciones
const translations = {
  en: {
    // Header & Navigation
    'nav.dashboard': 'Dashboard',
    'nav.transactions': 'Transactions',
    'nav.incomeSources': 'Income Sources',
    'nav.bankCredits': 'Bank Credits',
    'nav.analytics': 'Analytics',
    'nav.businessCanvas': 'Business Canvas',
    'nav.clients': 'Clients',
    'nav.properties': 'Properties',
    'nav.settings': 'Settings',
    'nav.signOut': 'Sign Out',

    // Authentication
    'auth.welcomeTitle': 'Welcome to OwnCRM',
    'auth.welcomeSubtitle': 'Sign in to manage your multi-source finances',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.enterEmail': 'Enter your email',
    'auth.enterPassword': 'Enter your password',
    'auth.signIn': 'Sign In',
    'auth.signingIn': 'Signing in...',
    'auth.orContinueWith': 'Or continue with',
    'auth.continueWithGoogle': 'Continue with Google',
    'auth.demoAccount': 'Demo Account:',
    'auth.authFailed': 'Authentication Failed',
    'auth.invalidCredentials': 'Invalid credentials. Please try again.',
    'auth.welcomeBack': 'Welcome back!',
    'auth.signInSuccess': 'You have been successfully signed in.',
    'auth.error': 'Error',
    'auth.unexpectedError': 'An unexpected error occurred. Please try again.',
    'auth.googleSignInError': 'Failed to sign in with Google.',

    // Dashboard
    'dashboard.welcomeBack': 'Welcome back',
    'dashboard.overviewSubtitle': 'Here\'s an overview of your financial activity across all sources.',
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.addTransaction': 'Add Transaction',
    'dashboard.addTransactionDesc': 'Record a new income or expense',
    'dashboard.newIncomeSource': 'New Income Source',
    'dashboard.newIncomeSourceDesc': 'Set up a new revenue stream',
    'dashboard.addCredit': 'Add Credit',
    'dashboard.addCreditDesc': 'Register a new bank credit',
    'dashboard.createCanvas': 'Create Canvas',
    'dashboard.createCanvasDesc': 'Plan a new business idea',

    // Financial Summary
    'financialSummary.totalIncome': 'Total Income',
    'financialSummary.totalExpenses': 'Total Expenses',
    'financialSummary.netProfit': 'Net Profit',
    'financialSummary.totalDebt': 'Total Debt',
    'financialSummary.fromLastMonth': 'from last month',

    // Charts & Analytics
    'charts.monthlyTrends': 'Monthly Financial Trends',
    'charts.monthlyTrendsDesc': 'Income, expenses, and profit over the last 6 months',
    'charts.incomeSources': 'Income Sources',
    'charts.incomeSourcesDesc': 'Distribution of income across different sources',
    'charts.expenseCategories': 'Expense Categories',
    'charts.expenseCategoriesDesc': 'Breakdown of expenses by category',

    // Recent Transactions
    'transactions.recent': 'Recent Transactions',
    'transactions.recentDesc': 'Your latest financial activities',
    'transactions.noTransactions': 'No transactions yet',
    'transactions.addFirst': 'Add your first transaction',
    'transactions.viewAll': 'View all',
    'transactions.managementTitle': 'Transactions',
    'transactions.managementDesc': 'Manage your income and expenses across all sources.',
    'transactions.managementComingSoon': 'Transaction management coming soon',
    'transactions.featureInDevelopment': 'This feature is under development',

    // General
    'general.pleaseSignIn': 'Please sign in to view',
    'general.userNotFound': 'User not found.',
    'general.comingSoon': 'Coming Soon',
    'general.inDevelopment': 'This feature is under development',
    'general.language': 'Language',

    // Income Sources
    'incomeSources.personalBusiness': 'Personal Business',
    'incomeSources.fixedEmployment': 'Fixed Employment',
    'incomeSources.airbnbProperty1': 'Airbnb Property 1',
    'incomeSources.airbnbProperty2': 'Airbnb Property 2',

    // Expense Categories
    'expenses.businessExpenses': 'Business Expenses',
    'expenses.personalExpenses': 'Personal Expenses',
    'expenses.propertyExpenses': 'Property Expenses',
    'expenses.creditPayments': 'Credit Payments',

    // Income vs Expenses
    'charts.income': 'Income',
    'charts.expenses': 'Expenses',
    'charts.profit': 'Profit',

    // Currency
    'currency.cop': 'Colombian Peso',
    'currency.usd': 'US Dollar',
    'currency.exchangeRate': 'Exchange Rate',
    'currency.baseCurrency': 'Base Currency',
    'currency.multiCurrency': 'Multi-Currency',
    'currency.converted': 'Converted'
  },
  es: {
    // Header & Navigation
    'nav.dashboard': 'Panel de Control',
    'nav.transactions': 'Transacciones',
    'nav.incomeSources': 'Fuentes de Ingreso',
    'nav.bankCredits': 'Créditos Bancarios',
    'nav.analytics': 'Análisis',
    'nav.businessCanvas': 'Modelo de Negocio',
    'nav.clients': 'Clientes',
    'nav.properties': 'Propiedades',
    'nav.settings': 'Configuración',
    'nav.signOut': 'Cerrar Sesión',

    // Authentication
    'auth.welcomeTitle': 'Bienvenido a OwnCRM',
    'auth.welcomeSubtitle': 'Inicia sesión para gestionar tus finanzas multi-fuente',
    'auth.email': 'Correo Electrónico',
    'auth.password': 'Contraseña',
    'auth.enterEmail': 'Introduce tu correo electrónico',
    'auth.enterPassword': 'Introduce tu contraseña',
    'auth.signIn': 'Iniciar Sesión',
    'auth.signingIn': 'Iniciando sesión...',
    'auth.orContinueWith': 'O continúa con',
    'auth.continueWithGoogle': 'Continuar con Google',
    'auth.demoAccount': 'Cuenta de Prueba:',
    'auth.authFailed': 'Autenticación Fallida',
    'auth.invalidCredentials': 'Credenciales inválidas. Inténtalo de nuevo.',
    'auth.welcomeBack': '¡Bienvenido de vuelta!',
    'auth.signInSuccess': 'Has iniciado sesión exitosamente.',
    'auth.error': 'Error',
    'auth.unexpectedError': 'Ocurrió un error inesperado. Inténtalo de nuevo.',
    'auth.googleSignInError': 'Error al iniciar sesión con Google.',

    // Dashboard
    'dashboard.welcomeBack': 'Bienvenido de vuelta',
    'dashboard.overviewSubtitle': 'Aquí tienes un resumen de tu actividad financiera en todas las fuentes.',
    'dashboard.quickActions': 'Acciones Rápidas',
    'dashboard.addTransaction': 'Agregar Transacción',
    'dashboard.addTransactionDesc': 'Registra un nuevo ingreso o gasto',
    'dashboard.newIncomeSource': 'Nueva Fuente de Ingreso',
    'dashboard.newIncomeSourceDesc': 'Configura un nuevo flujo de ingresos',
    'dashboard.addCredit': 'Agregar Crédito',
    'dashboard.addCreditDesc': 'Registra un nuevo crédito bancario',
    'dashboard.createCanvas': 'Crear Canvas',
    'dashboard.createCanvasDesc': 'Planifica una nueva idea de negocio',

    // Financial Summary
    'financialSummary.totalIncome': 'Ingresos Totales',
    'financialSummary.totalExpenses': 'Gastos Totales',
    'financialSummary.netProfit': 'Ganancia Neta',
    'financialSummary.totalDebt': 'Deuda Total',
    'financialSummary.fromLastMonth': 'desde el mes pasado',

    // Charts & Analytics
    'charts.monthlyTrends': 'Tendencias Financieras Mensuales',
    'charts.monthlyTrendsDesc': 'Ingresos, gastos y ganancias en los últimos 6 meses',
    'charts.incomeSources': 'Fuentes de Ingreso',
    'charts.incomeSourcesDesc': 'Distribución de ingresos por diferentes fuentes',
    'charts.expenseCategories': 'Categorías de Gastos',
    'charts.expenseCategoriesDesc': 'Desglose de gastos por categoría',

    // Recent Transactions
    'transactions.recent': 'Transacciones Recientes',
    'transactions.recentDesc': 'Tus últimas actividades financieras',
    'transactions.noTransactions': 'No hay transacciones aún',
    'transactions.addFirst': 'Agrega tu primera transacción',
    'transactions.viewAll': 'Ver todas',
    'transactions.managementTitle': 'Transacciones',
    'transactions.managementDesc': 'Gestiona tus ingresos y gastos en todas las fuentes.',
    'transactions.managementComingSoon': 'Gestión de transacciones próximamente',
    'transactions.featureInDevelopment': 'Esta función está en desarrollo',

    // General
    'general.pleaseSignIn': 'Por favor inicia sesión para ver',
    'general.userNotFound': 'Usuario no encontrado.',
    'general.comingSoon': 'Próximamente',
    'general.inDevelopment': 'Esta función está en desarrollo',
    'general.language': 'Idioma',

    // Income Sources
    'incomeSources.personalBusiness': 'Negocio Personal',
    'incomeSources.fixedEmployment': 'Empleo Fijo',
    'incomeSources.airbnbProperty1': 'Propiedad Airbnb 1',
    'incomeSources.airbnbProperty2': 'Propiedad Airbnb 2',

    // Expense Categories
    'expenses.businessExpenses': 'Gastos de Negocio',
    'expenses.personalExpenses': 'Gastos Personales',
    'expenses.propertyExpenses': 'Gastos de Propiedad',
    'expenses.creditPayments': 'Pagos de Crédito',

    // Income vs Expenses
    'charts.income': 'Ingresos',
    'charts.expenses': 'Gastos',
    'charts.profit': 'Ganancia',

    // Currency
    'currency.cop': 'Peso Colombiano',
    'currency.usd': 'Dólar Estadounidense',
    'currency.exchangeRate': 'Tasa de Cambio',
    'currency.baseCurrency': 'Moneda Base',
    'currency.multiCurrency': 'Multi-Moneda',
    'currency.converted': 'Convertido'
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')

  // Cargar idioma guardado al inicializar
  useEffect(() => {
    const savedLanguage = localStorage.getItem('owncrm-language') as Language
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'es')) {
      setLanguageState(savedLanguage)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('owncrm-language', lang)
  }

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}