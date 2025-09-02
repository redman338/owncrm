import { PrismaClient } from '@prisma/client'

export type Currency = 'COP' | 'USD'

export interface CurrencyConfig {
  code: Currency
  symbol: string
  name: string
  decimals: number
  thousandsSeparator: string
  decimalSeparator: string
  symbolPosition: 'before' | 'after'
}

export const SUPPORTED_CURRENCIES: Record<Currency, CurrencyConfig> = {
  COP: {
    code: 'COP',
    symbol: '$',
    name: 'Peso Colombiano',
    decimals: 0, // Los pesos normalmente no usan decimales
    thousandsSeparator: '.',
    decimalSeparator: ',',
    symbolPosition: 'before'
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    decimals: 2,
    thousandsSeparator: ',',
    decimalSeparator: '.',
    symbolPosition: 'before'
  }
}

export const DEFAULT_CURRENCY: Currency = 'COP'

export class CurrencyService {
  private prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  // Obtener la tasa de cambio actual
  async getExchangeRate(): Promise<number> {
    try {
      const setting = await this.prisma.appSetting.findUnique({
        where: { key: 'exchange_rate_usd_cop' }
      })
      
      return setting ? parseFloat(setting.value) : 4200 // Valor por defecto aproximado
    } catch (error) {
      console.error('Error getting exchange rate:', error)
      return 4200 // Fallback
    }
  }

  // Actualizar la tasa de cambio
  async updateExchangeRate(rate: number): Promise<void> {
    try {
      await this.prisma.appSetting.upsert({
        where: { key: 'exchange_rate_usd_cop' },
        update: { value: rate.toString(), updatedAt: new Date() },
        create: {
          key: 'exchange_rate_usd_cop',
          value: rate.toString(),
          description: 'Tasa de cambio USD a COP'
        }
      })
    } catch (error) {
      console.error('Error updating exchange rate:', error)
    }
  }

  // Convertir de USD a COP
  async convertUsdToCop(usdAmount: number): Promise<number> {
    const rate = await this.getExchangeRate()
    return usdAmount * rate
  }

  // Convertir de COP a USD
  async convertCopToUsd(copAmount: number): Promise<number> {
    const rate = await this.getExchangeRate()
    return copAmount / rate
  }

  // Convertir cualquier moneda a COP (moneda base)
  async convertToCop(amount: number, fromCurrency: Currency): Promise<number> {
    if (fromCurrency === 'COP') return amount
    return await this.convertUsdToCop(amount)
  }

  // Convertir desde COP a cualquier moneda
  async convertFromCop(copAmount: number, toCurrency: Currency): Promise<number> {
    if (toCurrency === 'COP') return copAmount
    return await this.convertCopToUsd(copAmount)
  }

  // Formatear moneda según configuración
  formatCurrency(amount: number, currency: Currency = DEFAULT_CURRENCY): string {
    const config = SUPPORTED_CURRENCIES[currency]
    
    // Redondear según decimales configurados
    const roundedAmount = Number(amount.toFixed(config.decimals))
    
    // Formatear el número
    const parts = roundedAmount.toFixed(config.decimals).split('.')
    
    // Agregar separadores de miles
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator)
    
    // Unir con separador decimal si hay decimales
    let formattedNumber = parts[0]
    if (config.decimals > 0 && parts[1]) {
      formattedNumber += config.decimalSeparator + parts[1]
    }
    
    // Agregar símbolo
    if (config.symbolPosition === 'before') {
      return `${config.symbol} ${formattedNumber} ${currency}`
    } else {
      return `${formattedNumber} ${config.symbol} ${currency}`
    }
  }

  // Formatear múltiples monedas (mostrar en COP y USD)
  async formatMultiCurrency(amount: number, originalCurrency: Currency): Promise<{
    original: string
    converted?: string
    rate?: number
  }> {
    const original = this.formatCurrency(amount, originalCurrency)
    
    if (originalCurrency === 'COP') {
      const rate = await this.getExchangeRate()
      const usdAmount = await this.convertCopToUsd(amount)
      return {
        original,
        converted: this.formatCurrency(usdAmount, 'USD'),
        rate
      }
    } else {
      const rate = await this.getExchangeRate()
      const copAmount = await this.convertUsdToCop(amount)
      return {
        original,
        converted: this.formatCurrency(copAmount, 'COP'),
        rate
      }
    }
  }

  // Obtener resumen financiero en múltiples monedas
  async getFinancialSummaryMultiCurrency(transactions: Array<{
    amount: number
    currency: Currency
    type: 'INCOME' | 'EXPENSE'
  }>): Promise<{
    totalIncomeCOP: number
    totalIncomeUSD: number
    totalExpensesCOP: number
    totalExpensesUSD: number
    netProfitCOP: number
    netProfitUSD: number
    exchangeRate: number
  }> {
    let totalIncomeCOP = 0
    let totalIncomeUSD = 0
    let totalExpensesCOP = 0
    let totalExpensesUSD = 0

    const exchangeRate = await this.getExchangeRate()

    for (const transaction of transactions) {
      const amountInCOP = await this.convertToCop(transaction.amount, transaction.currency)
      const amountInUSD = await this.convertFromCop(amountInCOP, 'USD')

      if (transaction.type === 'INCOME') {
        totalIncomeCOP += amountInCOP
        totalIncomeUSD += amountInUSD
      } else {
        totalExpensesCOP += amountInCOP
        totalExpensesUSD += amountInUSD
      }
    }

    return {
      totalIncomeCOP,
      totalIncomeUSD,
      totalExpensesCOP,
      totalExpensesUSD,
      netProfitCOP: totalIncomeCOP - totalExpensesCOP,
      netProfitUSD: totalIncomeUSD - totalExpensesUSD,
      exchangeRate
    }
  }
}

// Instancia global del servicio
let currencyService: CurrencyService | null = null

export function getCurrencyService(prisma?: PrismaClient): CurrencyService {
  if (!currencyService && prisma) {
    currencyService = new CurrencyService(prisma)
  }
  if (!currencyService) {
    throw new Error('CurrencyService not initialized. Provide Prisma client.')
  }
  return currencyService
}

// Funciones de utilidad para uso directo
export function formatCurrencyStatic(amount: number, currency: Currency = DEFAULT_CURRENCY): string {
  const config = SUPPORTED_CURRENCIES[currency]
  const roundedAmount = Number(amount.toFixed(config.decimals))
  const parts = roundedAmount.toFixed(config.decimals).split('.')
  
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.thousandsSeparator)
  
  let formattedNumber = parts[0]
  if (config.decimals > 0 && parts[1]) {
    formattedNumber += config.decimalSeparator + parts[1]
  }
  
  if (config.symbolPosition === 'before') {
    return `${config.symbol} ${formattedNumber} ${currency}`
  } else {
    return `${formattedNumber} ${config.symbol} ${currency}`
  }
}