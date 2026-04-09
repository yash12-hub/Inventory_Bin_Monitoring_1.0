import {
  DashboardIcon,
  ItemsIcon,
  AddItemIcon,
  SellItemIcon,
  EditAutoOrderIcon,
  TransactionIcon,
  RevenueIcon,
  SettingsIcon,
  HelpIcon,
} from '../DashboardIcons'

export const menuItems = [
  { key: 'dashboard', name: 'Dashboard', icon: DashboardIcon },
  { key: 'inventory', name: 'View Inventory', icon: ItemsIcon },
  { key: 'add-items', name: 'Add Items', icon: AddItemIcon },
  { key: 'sell-items', name: 'Move Out Items', icon: SellItemIcon },
  { key: 'edit-auto-order', name: 'Edit & Auto Order', icon: EditAutoOrderIcon },
  { key: 'transactions', name: 'Transaction History', icon: TransactionIcon },
  { key: 'bins', name: 'Bin Layout', icon: RevenueIcon },
]

export const generalItems = [
  { key: 'settings', name: 'Settings', icon: SettingsIcon },
  { key: 'help', name: 'Help', icon: HelpIcon },
]
