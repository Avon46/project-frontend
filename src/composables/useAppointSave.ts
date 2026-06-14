import { ref, type Ref } from 'vue'
import { getCXLXWorkingDate, updateAppoint } from '@/api/appointApi'
import type { AppointItem, ArrangeMode } from '@/types/appoint'
import {
  formatDateOnly,
  formatDateTimeLocal,
  pad2,
  isEarlierThanNowPlusFiveMinutes,
} from '@/composables/useDateTime'

type UseAppointSaveOptions = {
  appointList: Ref<AppointItem[]>
  arrangeMode: Ref<ArrangeMode>
  workdayCount: Ref<number>
  specifyDate: Ref<string>
  specifyHour: Ref<string>
  specifyMinute: Ref<string>
  specifySecond: Ref<string>
  sortByRecallTime: (items: AppointItem[]) => AppointItem[]
  handleQuery: () => Promise<void>
}

export function useAppointSave(options: UseAppointSaveOptions) {
  const {
    appointList,
    arrangeMode,
    workdayCount,
    specifyDate,
    specifyHour,
    specifyMinute,
    specifySecond,
    sortByRecallTime,
    handleQuery,
  } = options

  const saving = ref(false)

  function getCheckedItems() {
    return appointList.value.filter((item) => item.checked)
  }

  function getFirstCheckedItemByRecallTime() {
    return sortByRecallTime(getCheckedItems())[0]
  }

  function keepOnlyThisItemChecked(targetSno: number) {
    appointList.value.forEach((item) => {
      item.checked = item.sno === targetSno
    })
  }

  function resetCheckedItemResult() {
    getCheckedItems().forEach((item) => {
      item.result = ''
    })
  }

  function buildNewRecallTime(item: AppointItem, workDate: string | null = null) {
    if (arrangeMode.value === 'TODAY') {
      return buildTodayRecallTime(item.recallTime)
    }

    if (arrangeMode.value === 'WORKDAY') {
      if (!workDate) {
        return null
      }

      return buildRecallTimeByDateAndOriginalTime(workDate, item.recallTime)
    }

    if (arrangeMode.value === 'SPECIFY') {
      return buildSpecifyRecallTime()
    }

    return null
  }

  function buildTodayRecallTime(originalRecallTime: string) {
    const originalDate = new Date(originalRecallTime)
    const today = new Date()

    today.setHours(originalDate.getHours(), originalDate.getMinutes(), originalDate.getSeconds(), 0)

    return formatDateTimeLocal(today)
  }

  function buildRecallTimeByDateAndOriginalTime(
    targetDateText: string,
    originalRecallTime: string,
  ) {
    const originalDate = new Date(originalRecallTime)

    const hour = pad2(originalDate.getHours())
    const minute = pad2(originalDate.getMinutes())
    const second = pad2(originalDate.getSeconds())

    return `${targetDateText}T${hour}:${minute}:${second}`
  }

  function buildSpecifyRecallTime() {
    return `${specifyDate.value}T${specifyHour.value}:${specifyMinute.value}:${specifySecond.value}`
  }

  function validateSpecifyTime() {
    if (!specifyDate.value) {
      alert('請輸入指定日期')
      return false
    }

    if (!isValidTimePart(specifyHour.value, 0, 23)) {
      alert('請輸入正確的小時')
      return false
    }

    if (!isValidTimePart(specifyMinute.value, 0, 59)) {
      alert('請輸入正確的分鐘')
      return false
    }

    if (!isValidTimePart(specifySecond.value, 0, 59)) {
      alert('請輸入正確的秒數')
      return false
    }

    specifyHour.value = pad2(Number(specifyHour.value))
    specifyMinute.value = pad2(Number(specifyMinute.value))
    specifySecond.value = pad2(Number(specifySecond.value))

    return true
  }

  function isValidTimePart(value: string, min: number, max: number) {
    if (!/^\d{1,2}$/.test(value)) {
      return false
    }

    const numberValue = Number(value)

    return numberValue >= min && numberValue <= max
  }

  async function getWorkDateFromApi() {
    const today = new Date()

    const response = await getCXLXWorkingDate({
      theDATE: formatDateOnly(today),
      DAY: workdayCount.value,
      DIRECTION: true,
    })

    if (response.returnCode !== '0') {
      alert(response.msg)
      return null
    }

    if (!response.data || !response.data.workDate) {
      alert('工作天查詢失敗：回傳資料沒有 workDate')
      return null
    }

    return response.data.workDate
  }

  function refreshRelatedTabsInBackground() {
    console.log('背景刷新：結束碼頁籤、外撥名單頁籤、約訪提示動態頁籤')
  }

  function getErrorMessage(error: unknown) {
    if (error instanceof Error) {
      return error.message
    }

    return String(error)
  }

  async function handleSave() {
    if (getCheckedItems().length === 0) {
      alert('請先勾選資料')
      return
    }

    let saveItems = getCheckedItems()
    let workDate: string | null = null

    if (arrangeMode.value === 'WORKDAY') {
      if (
        workdayCount.value === null ||
        workdayCount.value === undefined ||
        workdayCount.value < 0
      ) {
        alert('請輸入正確的工作天數')
        return
      }

      try {
        workDate = await getWorkDateFromApi()

        if (!workDate) {
          return
        }
      } catch (error) {
        console.error('工作天查詢失敗：', error)
        alert(`工作天查詢失敗：${getErrorMessage(error)}`)
        return
      }
    }

    if (arrangeMode.value === 'SPECIFY') {
      if (!validateSpecifyTime()) {
        return
      }

      const firstCheckedItem = getFirstCheckedItemByRecallTime()

      if (!firstCheckedItem) {
        alert('請先勾選資料')
        return
      }

      keepOnlyThisItemChecked(firstCheckedItem.sno)
      saveItems = [firstCheckedItem]
    }

    resetCheckedItemResult()

    const checkedTotal = saveItems.length
    let abnormalCount = 0

    for (const item of saveItems) {
      const newRecallTime = buildNewRecallTime(item, workDate)

      if (!newRecallTime || isEarlierThanNowPlusFiveMinutes(newRecallTime)) {
        item.result = '異常'
        abnormalCount++
      }
    }

    if (abnormalCount > 0) {
      alert(
        `勾選 ${checkedTotal} 筆，異常 ${abnormalCount} 筆，設定時間不得小於現行時間 5 分鐘之內，\n請將處理異常的資料修正或取消勾選後，再重新點選儲存`,
      )
      return
    }

    let successCount = 0
    let failCount = 0

    saving.value = true

    try {
      for (const item of saveItems) {
        const newRecallTime = buildNewRecallTime(item, workDate)

        if (!newRecallTime) {
          item.result = '失敗'
          failCount++
          continue
        }

        try {
          const response = await updateAppoint({
            sno: item.sno,
            recallTime: newRecallTime,
          })

          if (response.returnCode === '0') {
            item.result = '完成'
            item.recallTime = newRecallTime
            successCount++
          } else {
            item.result = '失敗'
            failCount++
          }
        } catch (error) {
          console.error('更新約訪失敗：', error)
          item.result = '失敗'
          failCount++
        }
      }

      alert(`勾選 ${checkedTotal} 筆，完成 ${successCount} 筆，失敗 ${failCount} 筆`)

      if (failCount === 0) {
        refreshRelatedTabsInBackground()
        await handleQuery()
      }
    } finally {
      saving.value = false
    }
  }

  return {
    saving,
    handleSave,
  }
}
