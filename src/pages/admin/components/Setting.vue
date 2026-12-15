<!-- Setting.vue - Admin Settings: minimum deposit, active payment gateway + provider API keys -->
<template>
  <div class="space-y-6">
    <!-- Minimum Deposit -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">💰 Minimum Deposit</h3>
      <p class="text-xs text-gray-500 mb-6">
        Set the minimum deposit amount allowed across the whole system.
        The customer deposit page and server-side validation use this value immediately.
      </p>

      <div v-if="minDepositLoading" class="py-6 text-center text-gray-500 text-sm">Loading minimum deposit...</div>

      <template v-else>
        <div class="mb-5 px-4 py-3 rounded-xl bg-[#0D0D0D] border border-[#2A2A2A] flex items-center justify-between flex-wrap gap-2">
          <span class="text-sm text-gray-300">
            Current minimum deposit:
            <span class="font-bold text-white">TSh {{ formatMoney(currentMinDeposit) }}</span>
          </span>
          <button
            @click="loadMinDeposit(false)"
            class="text-xs text-rose-400 hover:text-rose-300 font-semibold"
          >
            🔄 Refresh
          </button>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div class="flex-1">
            <label class="block text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1.5">
              Minimum Deposit (TSh)
            </label>
            <input
              v-model.number="minDepositInput"
              type="number"
              min="1"
              step="100"
              placeholder="e.g. 78000"
              class="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-rose-500/60 transition-all"
            />
          </div>
          <button
            @click="saveMinDeposit"
            :disabled="savingMinDeposit"
            class="px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700"
          >
            {{ savingMinDeposit ? 'Saving...' : '💾 Save Minimum Deposit' }}
          </button>
        </div>
      </template>
    </div>

    <!-- Payment Gateway -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">💳 Payment Gateway (Deposit)</h3>
      <p class="text-xs text-gray-500 mb-6">
        Choose which provider is used for customer DEPOSITS. When one provider is having
        issues, switch to another (DaliPay / PalmPesa / Snipe / AnyPay / TrivaPesa) -
        customers can keep depositing without interruption. (Withdraw is not affected.)
      </p>

      <div v-if="loading" class="py-10 text-center text-gray-500 text-sm">Loading gateway...</div>

      <template v-else>
        <!-- Active status -->
        <div class="mb-6 px-4 py-3 rounded-xl bg-[#0D0D0D] border border-[#2A2A2A] flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3">
            <span class="relative flex h-2.5 w-2.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span class="text-sm text-gray-300">
              Currently active:
              <span class="font-bold text-white uppercase">{{ activeName }}</span>
            </span>
          </div>
          <button
            @click="loadGateway(false)"
            class="text-xs text-rose-400 hover:text-rose-300 font-semibold"
          >
            🔄 Refresh
          </button>
        </div>

        <!-- Provider options -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            v-for="p in providers"
            :key="p.key"
            @click="switchGateway(p.key)"
            :class="p.key === active
              ? 'border-emerald-500/60 bg-emerald-950/30'
              : 'border-[#2A2A2A] hover:border-rose-500/40 cursor-pointer'"
            class="relative rounded-2xl border p-5 transition-all duration-200"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                     :class="p.key === active ? 'bg-emerald-500/20' : 'bg-[#0D0D0D] border border-[#2A2A2A]'">
                  <span>{{ gatewayMeta(p.key).icon }}</span>
                </div>
                <div>
                  <p class="text-white font-bold">{{ p.name }}</p>
                  <p class="text-[11px] text-gray-500">{{ gatewayMeta(p.key).tagline }}</p>
                </div>
              </div>
              <span
                v-if="p.key === active"
                class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold"
              >
                ACTIVE
              </span>
              <span v-else class="text-[10px] px-2 py-0.5 rounded-full bg-[#2A2A2A] text-gray-400 font-semibold">
                Inactive
              </span>
            </div>
            <p class="text-xs text-gray-500 leading-relaxed">
              {{ gatewayDesc(p.key) }}
            </p>
            <button
              :disabled="switching || p.key === active"
              class="mt-4 w-full py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              :class="p.key === active
                ? 'bg-emerald-600/30 text-emerald-300'
                : 'bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700'"
            >
              {{ p.key === active ? '✓ Active' : (switching ? 'Switching...' : 'Enable ' + p.name) }}
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Provider API Keys -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">🔑 Provider API Keys</h3>
      <p class="text-xs text-gray-500 mb-6">
        Update each provider's API keys (DaliPay / PalmPesa / Snipe / AnyPay / TrivaPesa) directly
        from here. They are saved to the database and take effect immediately - no server
        restart required. For DaliPay, callbackSecret is the "callback secret" from their
        dashboard webhook settings (used to verify X-Signature).
      </p>

      <div v-if="keysLoading" class="py-10 text-center text-gray-500 text-sm">Loading API keys...</div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          v-for="(form, key) in keysForm"
          :key="key"
          class="rounded-2xl border border-[#2A2A2A] bg-[#0D0D0D] p-5"
        >
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-lg flex items-center justify-center text-base bg-[#1A1A1A] border border-[#2A2A2A]">
                <span>{{ gatewayMeta(key).icon }}</span>
              </div>
              <div>
                <p class="text-white font-bold">{{ providerName(key) }}</p>
                <p class="text-[11px] text-gray-500">
                  {{ gatewayMeta(key).fieldsHint }}
                </p>
              </div>
            </div>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#2A2A2A] text-gray-400 font-semibold uppercase">DB</span>
          </div>

          <div class="space-y-3">
            <div v-for="field in credentialFields(key)" :key="field" class="flex flex-col gap-1.5">
              <label class="text-[11px] text-gray-400 uppercase tracking-wide font-semibold">{{ field }}</label>
              <input
                v-model="form[field]"
                type="text"
                autocapitalize="off"
                autocomplete="off"
                class="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-rose-500/60 transition-all"
                :placeholder="'Enter ' + field"
              />
            </div>
          </div>

          <button
            @click="saveKeys(key)"
            :disabled="!!savingKey && savingKey !== key"
            class="mt-5 w-full py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            :class="
              savingKey === key
                ? 'bg-rose-600/20 text-rose-300'
                : 'bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700'
            "
          >
            {{ savingKey === key ? 'Updating...' : '💾 Update API Keys' }}
          </button>
        </div>
      </div>
    </div>

    <!-- AnyPay Reconciliation -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">🔁 AnyPay Reconciliation</h3>
      <p class="text-xs text-gray-500 mb-4">
        Force the server to check every PENDING AnyPay deposit with AnyPay
        (check-order-status) and credit any that have completed. Use this if a customer
        completed payment but their balance was not increased.
      </p>
      <button
        @click="runReconcile"
        :disabled="reconciling"
        class="px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-sky-500 to-sky-600 text-white hover:from-sky-600 hover:to-sky-700"
      >
        {{ reconciling ? 'Checking...' : '💠 Reconcile AnyPay Deposits' }}
      </button>
      <div v-if="reconcileResult" class="mt-4 text-xs text-gray-400 leading-relaxed">
        Pending: <span class="font-bold text-white">{{ reconcileResult.pending }}</span> ·
        Completed: <span class="font-bold text-emerald-400">{{ reconcileResult.completed }}</span> ·
        Failed: <span class="font-bold text-rose-400">{{ reconcileResult.failed }}</span> ·
        Tracked: <span class="font-bold text-gray-200">{{ reconcileResult.tracked }}</span>
      </div>
    </div>

    <!-- TrivaPesa Reconciliation -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">🟠 TrivaPesa Reconciliation</h3>
      <p class="text-xs text-gray-500 mb-4">
        Force the server to check every PENDING TrivaPesa collection
        (/api/v1/transactions/&#123;reference&#125;) and credit any that have completed. Use this if a
        customer completed payment but their balance was not increased.
      </p>
      <button
        @click="runTrivaPesaReconcile"
        :disabled="trivapesaReconciling"
        class="px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
      >
        {{ trivapesaReconciling ? 'Checking...' : '🟠 Reconcile TrivaPesa Deposits' }}
      </button>
      <div v-if="trivapesaReconcileResult" class="mt-4 text-xs text-gray-400 leading-relaxed">
        Pending: <span class="font-bold text-white">{{ trivapesaReconcileResult.pending }}</span> ·
        Completed: <span class="font-bold text-emerald-400">{{ trivapesaReconcileResult.completed }}</span> ·
        Failed: <span class="font-bold text-rose-400">{{ trivapesaReconcileResult.failed }}</span> ·
        Tracked: <span class="font-bold text-gray-200">{{ trivapesaReconcileResult.tracked }}</span>
      </div>
    </div>

    <!-- DaliPay Reconciliation -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h3 class="text-lg font-bold text-white mb-1">💠 DaliPay Reconciliation</h3>
      <p class="text-xs text-gray-500 mb-4">
        Force the server to check every PENDING DaliPay collection
        (/collections/{uuid}/status) and credit any that have completed. Use this if a
        customer completed payment but their balance was not increased.
      </p>
      <button
        @click="runDalipayReconcile"
        :disabled="dalipayReconciling"
        class="px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700"
      >
        {{ dalipayReconciling ? 'Checking...' : '💠 Reconcile DaliPay Deposits' }}
      </button>
      <div v-if="dalipayReconcileResult" class="mt-4 text-xs text-gray-400 leading-relaxed">
        Pending: <span class="font-bold text-white">{{ dalipayReconcileResult.pending }}</span> ·
        Completed: <span class="font-bold text-emerald-400">{{ dalipayReconcileResult.completed }}</span> ·
        Failed: <span class="font-bold text-rose-400">{{ dalipayReconcileResult.failed }}</span> ·
        Tracked: <span class="font-bold text-gray-200">{{ dalipayReconcileResult.tracked }}</span>
      </div>
    </div>

    <!-- Note -->
    <div class="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] p-6">
      <h4 class="text-sm font-bold text-white mb-2">ℹ️ How it works</h4>
      <ul class="text-xs text-gray-500 space-y-1.5 list-disc list-inside">
        <li>Changes take effect immediately - no server restart required.</li>
        <li>Deposits started with the previous provider continue to be tracked until completion.</li>
        <li>When the server restarts, the deposit gateway reverts to <b>TrivaPesa</b> (default).</li>
        <li>API keys are edited on the site and stored in the database, not hardcoded.</li>
        <li>If one provider has issues, simply switch to another - nothing else changes.</li>
      </ul>
    </div>

    <!-- Confirm Dialog Modal -->
    <Teleport to="body">
      <div
        v-if="confirmDialog.open"
        class="fixed inset-0 z-[100] flex items-center justify-center px-4"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="closeConfirm"></div>
        <div class="relative w-full max-w-md rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-6 shadow-2xl">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-500/15 flex items-center justify-center flex-shrink-0">
              <span class="text-lg">{{ confirmDialog.icon }}</span>
            </div>
            <div class="min-w-0">
              <h3 class="text-base font-bold text-white">{{ confirmDialog.title }}</h3>
              <p class="text-sm text-gray-400 mt-2">{{ confirmDialog.message }}</p>
              <p v-if="confirmDialog.note" class="text-xs text-gray-500 mt-1">
                {{ confirmDialog.note }}
              </p>
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button
              @click="closeConfirm"
              class="flex-1 py-2.5 rounded-lg text-sm font-bold bg-[#2A2A2A] text-gray-300 hover:bg-[#333] transition-all"
            >
              Cancel
            </button>
            <button
              @click="runConfirm"
              class="flex-1 py-2.5 rounded-lg text-sm font-bold bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700 transition-all"
            >
              {{ confirmDialog.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PaymentGatewayService from '../../../services/paymentGateway/paymentGateway.service'
import SettingsService from '../../../services/settings/settings.service'

const toast = useToast()

// ── Confirm dialog (replaces browser confirm/alert) ───────────────────────
const confirmDialog = ref({
  open: false,
  title: '',
  message: '',
  note: '',
  icon: '⚠️',
  confirmLabel: 'Confirm',
  onConfirm: null,
})

const openConfirm = ({ title, message, note = '', icon = '⚠️', confirmLabel = 'Confirm', onConfirm }) => {
  confirmDialog.value = { open: true, title, message, note, icon, confirmLabel, onConfirm }
}

const closeConfirm = () => {
  confirmDialog.value.open = false
}

const runConfirm = async () => {
  const action = confirmDialog.value.onConfirm
  confirmDialog.value.open = false
  if (typeof action === 'function') await action()
}

// ── Minimum deposit ───────────────────────────────────────────────────────
const minDepositLoading = ref(false)
const savingMinDeposit = ref(false)
const currentMinDeposit = ref(0)
const minDepositInput = ref(null)

const formatMoney = (n) => {
  const num = Number(n)
  return new Intl.NumberFormat('en-TZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(num) ? num : 0)
}

const loadMinDeposit = async (silent = true) => {
  if (!silent) minDepositLoading.value = true
  const result = await SettingsService.getMinimumDeposit()
  if (result.success && result.data) {
    const value = Number(result.data.minimum_deposit) || 0
    currentMinDeposit.value = value
    minDepositInput.value = value
  } else if (!silent) {
    toast.error(result.message || 'Failed to load minimum deposit', { position: 'bottom-right', timeout: 4000 })
  }
  minDepositLoading.value = false
}

const performSaveMinDeposit = async (value) => {
  savingMinDeposit.value = true
  const result = await SettingsService.updateMinimumDeposit(value)
  savingMinDeposit.value = false

  if (result.success && result.data) {
    const saved = Number(result.data.minimum_deposit) || value
    currentMinDeposit.value = saved
    minDepositInput.value = saved
    toast.success(`✅ Minimum deposit updated to TSh ${formatMoney(saved)}`, { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to update minimum deposit', { position: 'bottom-right', timeout: 4000 })
  }
}

const saveMinDeposit = () => {
  if (savingMinDeposit.value) return
  const value = Number(minDepositInput.value)
  if (!Number.isFinite(value) || value <= 0) {
    toast.error('Minimum deposit must be a number greater than 0', { position: 'bottom-right', timeout: 4000 })
    return
  }
  openConfirm({
    icon: '💰',
    title: 'Update Minimum Deposit',
    message: `Set the system minimum deposit to TSh ${formatMoney(value)}?`,
    note: 'This will apply immediately to all new deposits.',
    confirmLabel: 'Confirm',
    onConfirm: () => performSaveMinDeposit(value),
  })
}

// ── Payment gateway ───────────────────────────────────────────────────────
const loading = ref(false)
const switching = ref(false)
const active = ref('')
const providers = ref([])

const keysLoading = ref(false)
const savingKey = ref('')
const keysForm = ref({})

const reconciling = ref(false)
const reconcileResult = ref(null)

const dalipayReconciling = ref(false)
const dalipayReconcileResult = ref(null)

const trivapesaReconciling = ref(false)
const trivapesaReconcileResult = ref(null)

const performTrivaPesaReconcile = async () => {
  trivapesaReconciling.value = true
  trivapesaReconcileResult.value = null
  const result = await PaymentGatewayService.reconcileTrivaPesa()
  trivapesaReconciling.value = false
  if (result.success && result.data) {
    trivapesaReconcileResult.value = result.data
    toast.success('✅ TrivaPesa reconciliation completed', { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to reconcile TrivaPesa', { position: 'bottom-right', timeout: 4000 })
  }
}

const runTrivaPesaReconcile = () => {
  if (trivapesaReconciling.value) return
  openConfirm({
    icon: '🟠',
    title: 'Run TrivaPesa Reconciliation',
    message: 'Force TrivaPesa reconciliation now? It will check all PENDING transactions and credit completed ones.',
    confirmLabel: 'Run Now',
    onConfirm: performTrivaPesaReconcile,
  })
}

const performDalipayReconcile = async () => {
  dalipayReconciling.value = true
  dalipayReconcileResult.value = null
  const result = await PaymentGatewayService.reconcileDalipay()
  dalipayReconciling.value = false
  if (result.success && result.data) {
    dalipayReconcileResult.value = result.data
    toast.success('✅ DaliPay reconciliation completed', { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to reconcile DaliPay', { position: 'bottom-right', timeout: 4000 })
  }
}

const runDalipayReconcile = () => {
  if (dalipayReconciling.value) return
  openConfirm({
    icon: '💠',
    title: 'Run DaliPay Reconciliation',
    message: 'Force DaliPay reconciliation now? It will check all PENDING collections and credit completed ones.',
    confirmLabel: 'Run Now',
    onConfirm: performDalipayReconcile,
  })
}

const performReconcile = async () => {
  reconciling.value = true
  reconcileResult.value = null
  const result = await PaymentGatewayService.reconcileAnyPay()
  reconciling.value = false
  if (result.success && result.data) {
    reconcileResult.value = result.data
    toast.success('✅ AnyPay reconciliation completed', { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to reconcile AnyPay', { position: 'bottom-right', timeout: 4000 })
  }
}

const runReconcile = () => {
  if (reconciling.value) return
  openConfirm({
    icon: '🔁',
    title: 'Run AnyPay Reconciliation',
    message: 'Force AnyPay reconciliation now? It will check all PENDING deposits and credit completed ones.',
    confirmLabel: 'Run Now',
    onConfirm: performReconcile,
  })
}

const credentialFields = (gateway) => {
  if (gateway === 'dalipay') return ['publicKey', 'secretKey', 'callbackSecret', 'baseUrl']
  if (gateway === 'palmpesa') return ['apiToken', 'userId', 'baseUrl']
  if (gateway === 'trivapesa') return ['apiKey', 'webhookSecret', 'baseUrl']
  return ['apiKey', 'baseUrl']
}

const GATEWAY_META = {
  dalipay: { icon: '💠', tagline: 'Mobile money collections (USSD)', fieldsHint: 'publicKey · secretKey · callbackSecret · baseUrl' },
  palmpesa: { icon: '🌴', tagline: 'M-Pesa wall-initiated', fieldsHint: 'apiToken · userId · baseUrl' },
  snipe: { icon: '⚡', tagline: 'Mobile money USSD push', fieldsHint: 'apiKey · baseUrl' },
  anypay: { icon: '🔷', tagline: 'Mobile money wallet pull', fieldsHint: 'apiKey · baseUrl' },
  trivapesa: { icon: '🟠', tagline: 'Mobile money collections (USSD push)', fieldsHint: 'apiKey · webhookSecret · baseUrl' },
}

const gatewayMeta = (key) => GATEWAY_META[key] || { icon: '💳', tagline: '', fieldsHint: '' }

const gatewayDesc = (key) => {
  if (key === 'trivapesa') return 'Default. New deposits will go through TrivaPesa (collections/USSD push).'
  if (key === 'dalipay') return 'Click to enable - new deposits will go through DaliPay (collection + USSD push).'
  if (key === 'anypay') return 'Click to enable - new deposits will go through AnyPay.'
  if (key === 'snipe') return 'Click to enable - new deposits will go through Snipe.'
  return 'Click to enable - new deposits will go through PalmPesa.'
}

const providerName = (key) => {
  const p = providers.value.find((x) => x.key === key)
  return p ? p.name : key
}

const activeName = computed(() => {
  const p = providers.value.find((x) => x.key === active.value)
  return p ? p.name : active.value || '—'
})

const loadGateway = async (silent = true) => {
  if (!silent) loading.value = true
  const result = await PaymentGatewayService.getGateway()
  if (result.success && result.data) {
    active.value = result.data.active || ''
    providers.value = result.data.providers || []
  } else if (!silent) {
    toast.error(result.message || 'Failed to load gateway', { position: 'bottom-right', timeout: 4000 })
  }
  loading.value = false
}

const performSwitchGateway = async (key, nextName) => {
  switching.value = true
  const result = await PaymentGatewayService.setGateway(key)
  switching.value = false

  if (result.success) {
    active.value = result.data?.active || key
    toast.success(`✅ Deposit gateway switched to ${nextName.toUpperCase()}`, { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to switch gateway', { position: 'bottom-right', timeout: 4000 })
  }
}

const switchGateway = (key) => {
  if (switching.value || key === active.value) return

  const currentName = providers.value.find((x) => x.key === active.value)?.name || active.value
  const nextName = providers.value.find((x) => x.key === key)?.name || key
  openConfirm({
    icon: '💳',
    title: 'Switch Payment Gateway',
    message: `Switch the deposit gateway from ${currentName} to ${nextName}?`,
    note: 'New deposits will use the new provider immediately.',
    confirmLabel: 'Switch',
    onConfirm: () => performSwitchGateway(key, nextName),
  })
}

const initKeysForm = (providersData) => {
  const form = {}
  for (const key of Object.keys(providersData || {})) {
    const fields = credentialFields(key)
    const src = providersData[key] || {}
    form[key] = {}
    for (const f of fields) form[key][f] = src[f] || ''
  }
  return form
}

const loadKeys = async (silent = true) => {
  if (!silent) keysLoading.value = true
  const result = await PaymentGatewayService.getKeys()
  if (result.success && result.data) {
    keysForm.value = initKeysForm(result.data.providers)
  } else if (!silent) {
    toast.error(result.message || 'Failed to load API keys', { position: 'bottom-right', timeout: 4000 })
  }
  keysLoading.value = false
}

const performSaveKeys = async (key, nextName) => {
  const form = keysForm.value[key] || {}
  savingKey.value = key
  const result = await PaymentGatewayService.updateKeys(key, form)
  savingKey.value = ''

  if (result.success) {
    keysForm.value = initKeysForm(result.data?.providers)
    toast.success(`✅ ${nextName} API keys updated`, { position: 'bottom-right', timeout: 5000 })
  } else {
    toast.error(result.message || 'Failed to update API keys', { position: 'bottom-right', timeout: 4000 })
  }
}

const saveKeys = (key) => {
  if (savingKey.value || !key) return

  const nextName = providerName(key)
  openConfirm({
    icon: '🔑',
    title: 'Update API Keys',
    message: `Update ${nextName} API keys?`,
    note: 'New requests will use the updated keys immediately.',
    confirmLabel: 'Update',
    onConfirm: () => performSaveKeys(key, nextName),
  })
}

onMounted(() => {
  loadMinDeposit(false)
  loadGateway(false)
  loadKeys(false)
})
</script>

<style scoped></style>
