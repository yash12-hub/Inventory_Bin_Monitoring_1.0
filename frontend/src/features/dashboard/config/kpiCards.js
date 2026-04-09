import {
  StockIcon,
  ItemsIcon,
  CategoryIcon,
  DashboardIcon,
  AlertIcon,
  WarningIcon,
} from '../DashboardIcons'

export const kpiCards = [
  { title: 'Total Bin Capacity Used', value: '0%', subtitle: 'Across all mobile inventory bins', icon: StockIcon, iconTone: 'bg-sky-50 text-sky-600' },
  { title: 'Total Brands', value: '5', subtitle: 'Apple, Samsung, Redmi, Vivo, OPPO', icon: ItemsIcon, iconTone: 'bg-violet-50 text-violet-600' },
  { title: 'Total Categories', value: '25', subtitle: 'Series mapped across all brands', icon: CategoryIcon, iconTone: 'bg-indigo-50 text-indigo-600' },
  { title: 'Total Stock Units', value: '12,840', subtitle: 'Available across all bins', icon: DashboardIcon, iconTone: 'bg-emerald-50 text-emerald-600' },
  { title: 'Low Stock Items', value: '37', subtitle: 'Below minimum threshold', icon: AlertIcon, iconTone: 'bg-amber-50 text-amber-700' },
  { title: 'Out of Stock', value: '12', subtitle: 'Immediate replenishment needed', icon: WarningIcon, iconTone: 'bg-rose-50 text-rose-700' },
]

export const designationOptions = ['Manager', 'Supervisor', 'Owner', 'Stakeholder', 'Admin']
