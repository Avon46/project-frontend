import { computed, ref } from 'vue'
import { queryAppoint } from '@/api/appointApi'
import type { AppointItem } from '@/types/appoint'
import { formatDateOnly, formatTimeOnly } from '@/composables/useDateTime'

export function useAppointQuery() {
  const startDate = ref('')
  const startClock = ref('')
  const endDate = ref('')
  const endClock = ref('')

  const errorMessage = ref('')
  const loading = ref(false)

  const appointList = ref<AppointItem[]>([])

  const checkedCount = computed(() => {
    return appointList.value.filter((item) => item.checked).length
  })

  function setDefaultQueryTime() {
    const now = new Date()

    const start = new Date(now)
    start.setDate(start.getDate() - 1)

    const end = new Date(now)
    end.setHours(22, 0, 0, 0)

    startDate.value = formatDateOnly(start)
    startClock.value = formatTimeOnly(start)

    endDate.value = formatDateOnly(end)
    endClock.value = formatTimeOnly(end)
  }

  function getStartDateTime() {
    return `${startDate.value}T${startClock.value}`
  }

  function getEndDateTime() {
    return `${endDate.value}T${endClock.value}`
  }

  function sortByRecallTime(items: AppointItem[]) {
    return [...items].sort((a, b) => {
      return new Date(a.recallTime).getTime() - new Date(b.recallTime).getTime()
    })
  }

  function validateQueryTime() {
    if (!startDate.value || !startClock.value || !endDate.value || !endClock.value) {
      errorMessage.value = '查詢區間不得為空值，請重新輸入'
      return false
    }

    const start = new Date(getStartDateTime())
    const end = new Date(getEndDateTime())
    const now = new Date()

    const sixtyDaysBefore = new Date(now)
    sixtyDaysBefore.setDate(sixtyDaysBefore.getDate() - 60)

    const sixtyDaysAfter = new Date(now)
    sixtyDaysAfter.setDate(sixtyDaysAfter.getDate() + 60)

    if (start < sixtyDaysBefore) {
      errorMessage.value = '查詢期間僅能兩個月，請重新輸入'
      return false
    }

    if (end > sixtyDaysAfter) {
      errorMessage.value = '查詢期間僅能兩個月，請重新輸入'
      return false
    }

    if (start > end) {
      errorMessage.value = '查詢期間僅能兩個月，請重新輸入'
      return false
    }

    const diffMs = end.getTime() - start.getTime()
    const diffDays = diffMs / 1000 / 60 / 60 / 24

    if (diffDays > 60) {
      errorMessage.value = '查詢期間僅能兩個月，請重新輸入'
      return false
    }

    return true
  }

  async function handleQuery() {
    errorMessage.value = ''

    if (!validateQueryTime()) {
      return
    }

    loading.value = true

    try {
      const response = await queryAppoint({
        startTime: getStartDateTime(),
        endTime: getEndDateTime(),
      })

      if (response.returnCode !== '0') {
        errorMessage.value = response.msg
        appointList.value = []
        return
      }

      if (response.data.length === 0) {
        alert('查無資料，請再確認')
        appointList.value = []
        return
      }

      appointList.value = sortByRecallTime(
        response.data.map((item) => ({
          ...item,
          checked: false,
          result: '',
        })),
      )
    } catch (error) {
      console.error('查詢約訪資料失敗：', error)
      errorMessage.value = '查詢失敗，請再確認'
      appointList.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    startDate,
    startClock,
    endDate,
    endClock,
    errorMessage,
    loading,
    appointList,
    checkedCount,

    setDefaultQueryTime,
    handleQuery,
    sortByRecallTime,
  }
}
