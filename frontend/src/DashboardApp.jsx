// ---------------------------------------------------------------------------
// DashboardApp — thin orchestrator.
//   State / logic → src/hooks/   (useAuth, useInventoryData, useUIState, useInventoryActions)
//   Pure helpers  → src/utils/   (localStorage, constants, transforms)
//   View JSX     → src/features/dashboard/
// ---------------------------------------------------------------------------
import { Suspense, lazy, useEffect, useState } from 'react'

import useAuth from './hooks/useAuth'
import useInventoryData from './hooks/useInventoryData'
import useInventoryActions from './hooks/useInventoryActions'
import useUIState from './hooks/useUIState'

import { yAxisTicks, TOTAL_SHELVES, ROWS_PER_SHELF, ROW_CAPACITY } from './utils/constants'
import {
  readStoredAppSettings,
  writeStoredAppSettings,
  writeStoredSession,
  writeStoredRemember,
} from './utils/localStorage'
import { designationOptions } from './features/dashboard/config/kpiCards'
import { generalItems, menuItems } from './features/dashboard/config/menuConfig'

import AuthScreen from './features/dashboard/auth/AuthScreen'
import SidebarNav from './features/dashboard/layout/SidebarNav'
import TopHeader from './features/dashboard/layout/TopHeader'
import AddItemsView from './features/dashboard/views/AddItemsView'
import BinsView from './features/dashboard/views/BinsView'
import DashboardHomeView from './features/dashboard/views/DashboardHomeView'
import EditAutoOrderView from './features/dashboard/views/EditAutoOrderView'
import FallbackView from './features/dashboard/views/FallbackView'
import HelpView from './features/dashboard/views/HelpView'
import InventoryView from './features/dashboard/views/InventoryView'
import SellItemsView from './features/dashboard/views/SellItemsView'
import SettingsView from './features/dashboard/views/SettingsView'
import TransactionsView from './features/dashboard/views/TransactionsView'

const LazyWeeklyStockChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((m) => ({ default: m.WeeklyStockChart })))
const LazyCategoryStockBarChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((m) => ({ default: m.CategoryStockBarChart })))
const LazyStockSharePieChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((m) => ({ default: m.StockSharePieChart })))

// ═══════════════════════════════════════════════════════════════════════════

function DashboardApp() {
  // ── App-level state that multiple hooks depend on ────────────────────────
  const storedSettings = readStoredAppSettings()
  const [appSettings, setAppSettings] = useState(() => storedSettings)
  const [isDarkMode, setIsDarkMode] = useState(() => storedSettings.themeMode === 'dark')
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const showActionState = (message, isError = false) => {
    if (isError) { setActionError(message); setActionMessage('') }
    else { setActionMessage(message); setActionError('') }
  }
  const resetActionState = () => { setActionError(''); setActionMessage('') }

  useEffect(() => {
    writeStoredAppSettings(appSettings)
    setIsDarkMode(appSettings.themeMode === 'dark')
  }, [appSettings])

  // ── 1) Auth ──────────────────────────────────────────────────────────────
  const auth = useAuth()

  // ── 2) Inventory data + derived (backend sync, bin analytics, KPIs, …) ──
  const data = useInventoryData({
    appSettings,
    showActionState,
    canManageInventory: auth.canManageInventory,
  })

  // ── 3) UI state (filters, brand selection, bins, navigation) ─────────────
  const ui = useUIState({
    inventoryData: data.inventoryData,
    brandSummaryCards: data.brandSummaryCards,
    lowStockRows: data.lowStockRows,
    binAnalytics: data.binAnalytics,
    lowStockSectionRef: data.lowStockSectionRef,
    inventoryBreakdownSectionRef: data.inventoryBreakdownSectionRef,
    shelfRowDetailsRef: data.shelfRowDetailsRef,
  })

  // ── 4) CRUD actions ─────────────────────────────────────────────────────
  const actions = useInventoryActions({
    inventoryData: data.inventoryData,
    productIdByBrandSeries: data.productIdByBrandSeries,
    brandIdByName: data.brandIdByName,
    canManageInventory: auth.canManageInventory,
    showActionState,
    resetActionState,
    syncFromBackend: data.syncFromBackend,
    getSeriesDetails: data.getSeriesDetails,
    getCategoriesForBrand: data.getCategoriesForBrand,
    selectedBrand: ui.selectedBrand,
    setSelectedBrand: ui.setSelectedBrand,
    binAnalytics: data.binAnalytics,
  })

  // ── Sync profile form when session changes ───────────────────────────────
  useEffect(() => { auth.syncProfileForm() }, [auth.authSession])

  // ── Navigate + reset form state ──────────────────────────────────────────
  const navigateToView = (viewKey) => {
    ui.navigateToView(viewKey)
    resetActionState()
    if (viewKey === 'sell-items') {
      actions.setSellMode('sell-stock')
      actions.setSellForm({ brand: '', series: '', quantity: '' })
    }
    if (viewKey === 'add-items') {
      actions.setAddMode('item')
      actions.setAddItemType('existing-series')
      actions.setAddForm((prev) => ({ ...prev, quantity: '' }))
    }
  }

  const openProfileSettings = () => {
    navigateToView('settings')
    auth.setIsProfileMenuOpen(false)
  }

  // ── Auth gate ────────────────────────────────────────────────────────────
  if (!auth.isLoggedIn) {
    return (
      <AuthScreen
        authMode={auth.authMode}
        setAuthMode={auth.setAuthMode}
        authForm={auth.authForm}
        setAuthForm={auth.setAuthForm}
        designationOptions={designationOptions}
        rememberDevice={auth.rememberDevice}
        setRememberDevice={auth.setRememberDevice}
        authError={auth.authError}
        handleSignUp={auth.handleSignUp}
        handleSignIn={auth.handleSignIn}
        continueAsGuest={auth.continueAsGuest}
      />
    )
  }

  // ── Logged-in layout ─────────────────────────────────────────────────────
  return (
    <div className={`min-h-screen ${isDarkMode ? 'theme-dark bg-slate-950 text-slate-100' : 'bg-[#f6f8f7] text-slate-700'}`}>
      {data.isSyncing && (
        <div className="fixed right-4 top-4 z-[70] rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white shadow-lg">
          Syncing with backend...
        </div>
      )}

      <SidebarNav
        isSidebarCollapsed={ui.isSidebarCollapsed}
        setIsSidebarCollapsed={ui.setIsSidebarCollapsed}
        menuItems={menuItems}
        generalItems={generalItems}
        activeView={ui.activeView}
        navigateToView={navigateToView}
        handleLogout={auth.handleLogout}
      />

      <main className={`p-5 transition-all ${ui.isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
        <TopHeader
          isDarkMode={isDarkMode}
          setAppSettings={setAppSettings}
          openNotifications={ui.openNotifications}
          unreadNotificationCount={data.unreadNotificationCount}
          isNotificationOpen={ui.isNotificationOpen}
          combinedNotifications={data.combinedNotifications}
          handleMarkAllNotificationsRead={data.handleMarkAllNotificationsRead}
          canManageInventory={auth.canManageInventory}
          markingNotificationIds={data.markingNotificationIds}
          handleMarkNotificationRead={data.handleMarkNotificationRead}
          authSession={auth.authSession}
          accountDesignation={auth.accountDesignation}
          accountAccess={auth.accountAccess}
          isProfileMenuOpen={auth.isProfileMenuOpen}
          setIsProfileMenuOpen={auth.setIsProfileMenuOpen}
          openProfileSettings={openProfileSettings}
          writeStoredSession={writeStoredSession}
          setAuthSession={auth.setAuthSession}
          setAuthMode={auth.setAuthMode}
          setAuthForm={auth.setAuthForm}
          setAuthError={auth.setAuthError}
          navigateToView={navigateToView}
          handleLogout={auth.handleLogout}
        />

        {auth.isGuestMode && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
            Guest mode is active. You can view all data, but create/update/delete actions are disabled.
          </div>
        )}

        {ui.activeView === 'dashboard' && (
          <DashboardHomeView
            dashboardCards={data.dashboardCards}
            handleDashboardCardClick={ui.handleDashboardCardClick}
            LazyWeeklyStockChart={LazyWeeklyStockChart}
            weeklyInventory={data.weeklyInventory}
            yAxisTicks={yAxisTicks}
            weeklyMovedInInventory={data.weeklyMovedInInventory}
            lowStockSectionRef={data.lowStockSectionRef}
            showLowStockFilters={ui.showLowStockFilters}
            hasLowStockFiltersActive={ui.hasLowStockFiltersActive}
            clearLowStockFilters={ui.clearLowStockFilters}
            setShowLowStockFilters={ui.setShowLowStockFilters}
            lowStockFilterBrand={ui.lowStockFilterBrand}
            setLowStockFilterBrand={ui.setLowStockFilterBrand}
            brandNames={data.brandNames}
            lowStockFilterCategory={ui.lowStockFilterCategory}
            setLowStockFilterCategory={ui.setLowStockFilterCategory}
            categoryOptions={data.categoryOptions}
            lowStockSearchTerm={ui.lowStockSearchTerm}
            setLowStockSearchTerm={ui.setLowStockSearchTerm}
            lowStockSortBy={ui.lowStockSortBy}
            setLowStockSortBy={ui.setLowStockSortBy}
            filteredLowStockRows={ui.filteredLowStockRows}
            binAnalytics={data.binAnalytics}
            canManageInventory={auth.canManageInventory}
            showActionState={showActionState}
            resetActionState={resetActionState}
            navigateToView={navigateToView}
            setAddMode={actions.setAddMode}
            setAddItemType={actions.setAddItemType}
            setAddForm={actions.setAddForm}
          />
        )}

        {ui.activeView === 'inventory' && (
          <InventoryView
            brandSummaryCards={data.brandSummaryCards}
            selectedBrand={ui.selectedBrand}
            setSelectedBrand={ui.setSelectedBrand}
            selectedBrandData={ui.selectedBrandData}
            selectedBrandCategoryCount={ui.selectedBrandCategoryCount}
            selectedBrandTotalStock={ui.selectedBrandTotalStock}
            selectedBrandSeriesCount={ui.selectedBrandSeriesCount}
            showInventoryFilters={ui.showInventoryFilters}
            hasInventoryFiltersActive={ui.hasInventoryFiltersActive}
            clearInventoryFilters={ui.clearInventoryFilters}
            setShowInventoryFilters={ui.setShowInventoryFilters}
            inventoryFilterBrand={ui.inventoryFilterBrand}
            setInventoryFilterBrand={ui.setInventoryFilterBrand}
            brandNames={data.brandNames}
            inventoryFilterCategory={ui.inventoryFilterCategory}
            setInventoryFilterCategory={ui.setInventoryFilterCategory}
            categoryOptions={data.categoryOptions}
            inventoryFilterStatus={ui.inventoryFilterStatus}
            setInventoryFilterStatus={ui.setInventoryFilterStatus}
            inventorySearchTerm={ui.inventorySearchTerm}
            setInventorySearchTerm={ui.setInventorySearchTerm}
            inventorySortBy={ui.inventorySortBy}
            setInventorySortBy={ui.setInventorySortBy}
            filteredInventoryBreakdownRows={ui.filteredInventoryBreakdownRows}
            inventoryBreakdownSectionRef={data.inventoryBreakdownSectionRef}
            selectedBrandCategoryData={ui.selectedBrandCategoryData}
            LazyCategoryStockBarChart={LazyCategoryStockBarChart}
            LazyStockSharePieChart={LazyStockSharePieChart}
            selectedBrandPieData={ui.selectedBrandPieData}
            selectedBrandPieColors={ui.selectedBrandPieColors}
            navigateToView={navigateToView}
            jumpToShelf={ui.jumpToShelf}
          />
        )}

        {ui.activeView === 'add-items' && (
          <AddItemsView
            addMode={actions.addMode}
            setAddMode={actions.setAddMode}
            resetActionState={resetActionState}
            addItemType={actions.addItemType}
            setAddItemType={actions.setAddItemType}
            setAddForm={actions.setAddForm}
            addForm={actions.addForm}
            brandNames={data.brandNames}
            getCategoryForSeries={data.getCategoryForSeries}
            getSeriesForBrand={data.getSeriesForBrand}
            categoryOptions={data.categoryOptions}
            getCategoriesForBrand={data.getCategoriesForBrand}
            selectedAddSeriesInfo={actions.selectedAddSeriesInfo}
            handleAddExistingSeriesStock={actions.handleAddExistingSeriesStock}
            handleAddNewSeriesToBrand={actions.handleAddNewSeriesToBrand}
            canManageInventory={auth.canManageInventory}
            actionError={actionError}
            actionMessage={actionMessage}
            newBrandForm={actions.newBrandForm}
            setNewBrandForm={actions.setNewBrandForm}
            handleCreateBrand={actions.handleCreateBrand}
            shelfCapacityWarning={actions.shelfCapacityWarning}
            handleCapacityConfirmFit={actions.handleCapacityConfirmFit}
            handleCapacityConfirmProceed={actions.handleCapacityConfirmProceed}
            handleCapacityCancel={actions.handleCapacityCancel}
            lastAddedInfo={actions.lastAddedInfo}
            setLastAddedInfo={actions.setLastAddedInfo}
            binAnalytics={data.binAnalytics}
            navigateToView={navigateToView}
            jumpToShelf={ui.jumpToShelf}
          />
        )}

        {ui.activeView === 'sell-items' && (
          <SellItemsView
            sellMode={actions.sellMode}
            setSellMode={actions.setSellMode}
            resetActionState={resetActionState}
            deleteTarget={actions.deleteTarget}
            setDeleteTarget={actions.setDeleteTarget}
            sellForm={actions.sellForm}
            setSellForm={actions.setSellForm}
            brandNames={data.brandNames}
            getSeriesForBrand={data.getSeriesForBrand}
            handleSellStock={actions.handleSellStock}
            canManageInventory={auth.canManageInventory}
            selectedSellSeriesInfo={actions.selectedSellSeriesInfo}
            deleteSeriesForm={actions.deleteSeriesForm}
            setDeleteSeriesForm={actions.setDeleteSeriesForm}
            handleDeleteSeries={actions.handleDeleteSeries}
            deleteBrandForm={actions.deleteBrandForm}
            setDeleteBrandForm={actions.setDeleteBrandForm}
            handleDeleteBrand={actions.handleDeleteBrand}
            actionError={actionError}
            actionMessage={actionMessage}
          />
        )}

        {ui.activeView === 'transactions' && (
          <TransactionsView transactions={data.transactions} />
        )}

        {ui.activeView === 'edit-auto-order' && (
          <EditAutoOrderView
            inventoryData={data.inventoryData}
            getEditDraft={actions.getEditDraft}
            updateEditDraft={actions.updateEditDraft}
            saveEditDraft={actions.saveEditDraft}
            canManageInventory={auth.canManageInventory}
            resetEditDraft={actions.resetEditDraft}
            actionError={actionError}
            actionMessage={actionMessage}
          />
        )}

        {ui.activeView === 'bins' && (
          <BinsView
            TOTAL_SHELVES={TOTAL_SHELVES}
            ROWS_PER_SHELF={ROWS_PER_SHELF}
            ROW_CAPACITY={ROW_CAPACITY}
            binAnalytics={data.binAnalytics}
            binSearchTerm={ui.binSearchTerm}
            setBinSearchTerm={ui.setBinSearchTerm}
            matchingShelfNumbers={ui.matchingShelfNumbers}
            jumpToShelf={ui.jumpToShelf}
            selectedShelfNumber={ui.selectedShelfNumber}
            selectedShelfDetails={ui.selectedShelfDetails}
            selectedShelfStats={ui.selectedShelfStats}
            shelfRowDetailsRef={data.shelfRowDetailsRef}
            navigateToView={navigateToView}
            setSelectedBrand={ui.setSelectedBrand}
          />
        )}

        {ui.activeView === 'settings' && (
          <SettingsView
            appSettings={appSettings}
            setAppSettings={setAppSettings}
            authSession={auth.authSession}
            accountDesignation={auth.accountDesignation}
            accountAccess={auth.accountAccess}
            profileForm={auth.profileForm}
            setProfileForm={auth.setProfileForm}
            designationOptions={designationOptions}
            rememberDevice={auth.rememberDevice}
            setRememberDevice={auth.setRememberDevice}
            writeStoredRemember={writeStoredRemember}
            profileError={auth.profileError}
            profileMessage={auth.profileMessage}
            handleSaveProfile={auth.handleSaveProfile}
            isGuestMode={auth.isGuestMode}
            handleDeleteProfile={auth.handleDeleteProfile}
          />
        )}

        {ui.activeView === 'help' && <HelpView />}

        {ui.activeView !== 'dashboard' && ui.activeView !== 'inventory' && ui.activeView !== 'add-items' && ui.activeView !== 'sell-items' && ui.activeView !== 'edit-auto-order' && ui.activeView !== 'transactions' && ui.activeView !== 'bins' && ui.activeView !== 'settings' && ui.activeView !== 'help' && (
          <FallbackView menuItems={menuItems} activeView={ui.activeView} />
        )}
      </main>
    </div>
  )
}

export default DashboardApp
