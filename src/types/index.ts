import { 
  User, 
  Transaction, 
  Category, 
  Subcategory,
  IncomeSource, 
  IncomeSourceType,
  Client,
  Project,
  Property,
  Reservation,
  BankCredit,
  CreditPayment,
  AmortizationSchedule,
  BusinessCanvas,
  CanvasBlock,
  EntrepreneurshipIdea,
  VentureMetric,
  FinancialProjection,
  InvoiceRecord,
  TransactionType,
  ProjectStatus,
  InvoiceStatus,
  PropertyType,
  ReservationStatus,
  CanvasStatus,
  CanvasBlockType,
  IdeaStatus,
  Priority,
  ProjectionType,
  ProjectionScenario
} from '@prisma/client'

export type {
  User,
  Transaction,
  Category,
  Subcategory,
  IncomeSource,
  IncomeSourceType,
  Client,
  Project,
  Property,
  Reservation,
  BankCredit,
  CreditPayment,
  AmortizationSchedule,
  BusinessCanvas,
  CanvasBlock,
  EntrepreneurshipIdea,
  VentureMetric,
  FinancialProjection,
  InvoiceRecord,
  TransactionType,
  ProjectStatus,
  InvoiceStatus,
  PropertyType,
  ReservationStatus,
  CanvasStatus,
  CanvasBlockType,
  IdeaStatus,
  Priority,
  ProjectionType,
  ProjectionScenario
}

// Extended types for UI components
export interface TransactionWithRelations extends Transaction {
  category?: Category | null
  subcategory?: Subcategory | null
  incomeSource?: IncomeSource | null
  client?: Client | null
  property?: Property | null
  project?: Project | null
  bankCredit?: BankCredit | null
}

export interface IncomeSourceWithRelations extends IncomeSource {
  type: IncomeSourceType
  transactions: Transaction[]
  ventureMetrics: VentureMetric[]
  _count?: {
    transactions: number
  }
}

export interface ClientWithRelations extends Client {
  transactions: Transaction[]
  projects: Project[]
  invoices: InvoiceRecord[]
  _count?: {
    transactions: number
    projects: number
    invoices: number
  }
}

export interface ProjectWithRelations extends Project {
  client?: Client | null
  transactions: Transaction[]
  invoices: InvoiceRecord[]
  _count?: {
    transactions: number
    invoices: number
  }
}

export interface PropertyWithRelations extends Property {
  reservations: Reservation[]
  transactions: Transaction[]
  _count?: {
    reservations: number
    transactions: number
  }
}

export interface BankCreditWithRelations extends BankCredit {
  payments: CreditPayment[]
  amortization: AmortizationSchedule[]
  transactions: Transaction[]
  _count?: {
    payments: number
  }
}

export interface BusinessCanvasWithRelations extends BusinessCanvas {
  blocks: CanvasBlock[]
  projections: FinancialProjection[]
  user: User
}

export interface EntrepreneurshipIdeaWithRelations extends EntrepreneurshipIdea {
  metrics: VentureMetric[]
  projections: FinancialProjection[]
  user: User
}

// Dashboard and Analytics types
export interface DashboardMetrics {
  totalIncome: number
  totalExpenses: number
  netProfit: number
  monthlyGrowth: number
  incomeBySource: Array<{
    source: string
    amount: number
    percentage: number
  }>
  expensesByCategory: Array<{
    category: string
    amount: number
    percentage: number
  }>
  recentTransactions: TransactionWithRelations[]
}

export interface FinancialSummary {
  period: string
  income: number
  expenses: number
  profit: number
  profitMargin: number
}

export interface PropertyMetrics {
  propertyId: string
  name: string
  occupancyRate: number
  averageDailyRate: number
  monthlyRevenue: number
  totalExpenses: number
  netProfit: number
  upcomingReservations: number
}

export interface CreditSummary {
  creditId: string
  bankName: string
  currentBalance: number
  monthlyPayment: number
  remainingMonths: number
  nextPaymentDate: Date
  totalInterestPaid: number
}

// Form types
export interface TransactionFormData {
  amount: number
  type: TransactionType
  description: string
  date: Date
  categoryId?: string
  subcategoryId?: string
  incomeSourceId?: string
  clientId?: string
  propertyId?: string
  projectId?: string
  bankCreditId?: string
  tags: string[]
  isRecurring: boolean
  recurringConfig?: any
}

export interface IncomeSourceFormData {
  name: string
  description?: string
  typeId: string
  isActive: boolean
  configuration?: any
}

export interface ClientFormData {
  name: string
  email?: string
  phone?: string
  company?: string
  address?: string
  notes?: string
}

export interface ProjectFormData {
  name: string
  description?: string
  clientId?: string
  status: ProjectStatus
  startDate?: Date
  endDate?: Date
  estimatedBudget?: number
}

export interface PropertyFormData {
  name: string
  address: string
  type: PropertyType
  bedrooms?: number
  bathrooms?: number
  maxGuests?: number
  pricePerNight?: number
  description?: string
  amenities: string[]
}

export interface BankCreditFormData {
  bankName: string
  creditType: string
  initialAmount: number
  interestRate: number
  termMonths: number
  startDate: Date
  description?: string
}

export interface CanvasFormData {
  name: string
  description?: string
  industry?: string
}

export interface EntrepreneurshipIdeaFormData {
  name: string
  description: string
  status: IdeaStatus
  priority: Priority
  estimatedInvestment?: number
  expectedROI?: number
  targetMarket?: string
  timeline?: any
  risks: string[]
  opportunities: string[]
  notes?: string
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// Filter and search types
export interface TransactionFilters {
  type?: TransactionType
  categoryId?: string
  incomeSourceId?: string
  dateFrom?: Date
  dateTo?: Date
  minAmount?: number
  maxAmount?: number
  tags?: string[]
  search?: string
}

export interface DateRange {
  from: Date
  to: Date
}

// Canvas specific types
export interface CanvasBlockContent {
  items: Array<{
    id: string
    text: string
    notes?: string
    priority?: number
  }>
  connections?: Array<{
    from: string
    to: string
    type: string
  }>
}

export interface CanvasValidation {
  blockType: CanvasBlockType
  isValid: boolean
  completeness: number
  suggestions: string[]
}

// Chart data types
export interface ChartDataPoint {
  name: string
  value: number
  color?: string
}

export interface TimeSeriesData {
  date: string
  income: number
  expenses: number
  profit: number
}

export interface ComparisonData {
  category: string
  current: number
  previous: number
  change: number
  changePercent: number
}