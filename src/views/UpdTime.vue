<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getCXLXWorkingDate, queryAppoint, updateAppoint } from '@/api/appointApi'
import type { AppointItem, ArrangeMode } from '@/types/appoint'

const startDate = ref('')
const startClock = ref('')
const endDate = ref('')
const endClock = ref('')

const arrangeMode = ref<ArrangeMode>('TODAY')
const workdayCount = ref<number>(0)

const specifyDate = ref('')
const specifyHour = ref('09')
const specifyMinute = ref('00')
const specifySecond = ref('00')

const errorMessage = ref('')
const loading = ref(false)
const saving = ref(false)

const appointList = ref<AppointItem[]>([])

const checkedCount = computed(() => {
    return appointList.value.filter((item) => item.checked).length
})

onMounted(() => {
    setDefaultQueryTime()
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

function formatDateOnly(date: Date) {
    const year = date.getFullYear()
    const month = pad2(date.getMonth() + 1)
    const day = pad2(date.getDate())

    return `${year}-${month}-${day}`
}

function formatTimeOnly(date: Date) {
    const hour = pad2(date.getHours())
    const minute = pad2(date.getMinutes())
    const second = pad2(date.getSeconds())

    return `${hour}:${minute}:${second}`
}

function formatDateTimeLocal(date: Date) {
    return `${formatDateOnly(date)}T${formatTimeOnly(date)}`
}

function pad2(value: number) {
    return String(value).padStart(2, '0')
}

function getStartDateTime() {
    return `${startDate.value}T${startClock.value}`
}

function getEndDateTime() {
    return `${endDate.value}T${endClock.value}`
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

        appointList.value = response.data.map((item) => ({
            ...item,
            checked: false,
            result: '',
        }))
    } catch (error) {
        console.error('查詢約訪資料失敗：', error)
        errorMessage.value = '查詢失敗，請再確認'
        appointList.value = []
    } finally {
        loading.value = false
    }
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

function getCheckedItems() {
    return appointList.value.filter((item) => item.checked)
}

function getFirstCheckedItem() {
    return appointList.value.find((item) => item.checked)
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

    today.setHours(
        originalDate.getHours(),
        originalDate.getMinutes(),
        originalDate.getSeconds(),
        0,
    )

    return formatDateTimeLocal(today)
}

function buildRecallTimeByDateAndOriginalTime(targetDateText: string, originalRecallTime: string) {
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

function isEarlierThanNowPlusFiveMinutes(newRecallTime: string) {
    const newTime = new Date(newRecallTime)
    const limitTime = new Date()

    limitTime.setMinutes(limitTime.getMinutes() + 5)

    return newTime <= limitTime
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
        if (workdayCount.value === null || workdayCount.value === undefined || workdayCount.value < 0) {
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

        const firstCheckedItem = getFirstCheckedItem()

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
</script>

<template>
    <div class="page-wrap">
        <div class="popup-card">
            <div class="popup-header">
                <h1>重新安排約訪時間</h1>
                <button type="button" class="close-btn">×</button>
            </div>

            <div class="popup-body">
                <section class="block">
                    <h2 class="green-title">尚未完成約訪名單如下：</h2>

                    <div class="query-area">
                        <div class="query-row">
                            <label class="query-label">查詢日期：</label>

                            <input v-model="startDate" type="date" class="date-input" />
                            <input v-model="startClock" type="time" step="1" class="time-input" />

                            <span class="tilde">～</span>

                            <input v-model="endDate" type="date" class="date-input" />
                            <input v-model="endClock" type="time" step="1" class="time-input" />

                            <button type="button" class="search-btn" :disabled="loading" @click="handleQuery">
                                {{ loading ? '查詢中' : '查詢' }}
                            </button>
                        </div>
                    </div>

                    <div class="result-toolbar">
                        <div class="count-box">
                            <span>查詢結果：</span>
                            <span class="count-text">目前勾選 {{ checkedCount }} 筆</span>
                        </div>

                        <div class="count-box">
                            <span>查詢筆數：</span>
                            <span>{{ appointList.length }} 筆</span>
                        </div>
                    </div>

                    <p v-if="errorMessage" class="error-message">
                        {{ errorMessage }}
                    </p>

                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>勾選</th>
                                    <th>執行結果</th>
                                    <th>名單序號</th>
                                    <th>客戶姓名</th>
                                    <th>專案名稱</th>
                                    <th>約訪時間</th>
                                    <th>撥出電話</th>
                                    <th>名單回收日</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-if="appointList.length === 0">
                                    <td colspan="8" class="empty-row">尚未查詢資料</td>
                                </tr>

                                <tr v-for="item in appointList" :key="item.sno">
                                    <td>
                                        <input v-model="item.checked" type="checkbox" />
                                    </td>

                                    <td :class="{ resultError: item.result === '失敗' || item.result === '異常' }">
                                        {{ item.result }}
                                    </td>

                                    <td>{{ item.listNo }}</td>
                                    <td>{{ item.custName }}</td>
                                    <td>{{ item.campName }}</td>
                                    <td>{{ item.recallTime }}</td>
                                    <td>{{ item.listLastphone }}</td>
                                    <td>{{ item.campServiceDt }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section class="block">
                    <h2 class="green-title">重新設定安排方式：</h2>

                    <div class="arrange-list">
                        <label class="arrange-item">
                            <input v-model="arrangeMode" type="radio" value="TODAY" />
                            <span>安排至今日約訪時間</span>
                        </label>

                        <label class="arrange-item">
                            <input v-model="arrangeMode" type="radio" value="WORKDAY" />
                            <span>安排至</span>
                            <span class="today-badge">今日</span>
                            <span>+</span>
                            <input v-model.number="workdayCount" type="number" min="0" class="workday-input" />
                            <span>工作天</span>
                        </label>

                        <div class="arrange-item specify-row">
                            <label class="specify-label">
                                <input v-model="arrangeMode" type="radio" value="SPECIFY" />
                                <span>安排至此約訪時間：</span>
                            </label>

                            <input v-model="specifyDate" type="date" class="date-input"
                                :disabled="arrangeMode !== 'SPECIFY'" />

                            <input v-model="specifyHour" type="text" maxlength="2" class="mini-time-input"
                                :disabled="arrangeMode !== 'SPECIFY'" />
                            <span>:</span>

                            <input v-model="specifyMinute" type="text" maxlength="2" class="mini-time-input"
                                :disabled="arrangeMode !== 'SPECIFY'" />
                            <span>:</span>

                            <input v-model="specifySecond" type="text" maxlength="2" class="mini-time-input"
                                :disabled="arrangeMode !== 'SPECIFY'" />

                            <span class="hint-text">（若選擇該項，只會處理你所勾選的第一筆資料）</span>
                        </div>
                    </div>
                </section>

                <div class="footer-bar">
                    <button type="button" class="save-btn" :disabled="saving" @click="handleSave">
                        {{ saving ? '儲存中...' : '儲存' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.page-wrap {
    min-height: 100vh;
    padding: 20px;
    background: #f5f5f5;
    box-sizing: border-box;
}

.popup-card {
    max-width: 1280px;
    margin: 0 auto;
    background: #fff;
    border: 1px solid #d8d8d8;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
}

.popup-header {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    padding: 18px 24px;
    border-bottom: 1px solid #e6e6e6;
}

.popup-header h1 {
    margin: 0;
    font-size: 30px;
    font-weight: 700;
    color: #333;
}

.close-btn {
    position: absolute;
    right: 20px;
    top: 14px;
    border: none;
    background: transparent;
    font-size: 34px;
    color: #777;
    cursor: pointer;
}

.popup-body {
    padding: 24px;
}

.block {
    border: 1px solid #e3e3e3;
    border-radius: 4px;
    padding: 18px 18px 22px;
    margin-bottom: 24px;
}

.green-title {
    margin: 0 0 18px;
    color: #2c9d58;
    font-size: 24px;
    font-weight: 700;
}

.query-area {
    margin-bottom: 28px;
}

.query-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
}

.query-label {
    font-weight: 700;
    color: #555;
}

.date-input,
.time-input {
    height: 40px;
    line-height: 40px;
    padding: 0 10px;
    border: 1px solid #cfcfcf;
    border-radius: 4px;
    font-size: 16px;
    box-sizing: border-box;
}

.date-input {
    width: 160px;
}

.time-input {
    width: 170px;
    min-width: 165px;
}

.tilde {
    font-size: 20px;
    color: #444;
}

.search-btn {
    min-width: 76px;
    height: 38px;
    border: none;
    border-radius: 4px;
    background: #14a44d;
    color: #fff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
}

.search-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.result-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-top: 4px;
    margin-bottom: 16px;
    flex-wrap: wrap;
    clear: both;
}

.count-box {
    font-size: 18px;
    color: #555;
}

.count-text {
    color: #e63d3d;
    font-weight: 700;
}

.error-message {
    margin: 8px 0 12px;
    color: #d60000;
    font-size: 16px;
    font-weight: 700;
}

.table-wrap {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    table-layout: auto;
}

th,
td {
    border: 1px solid #d4d4d4;
    padding: 10px 8px;
    text-align: center;
    font-size: 16px;
    color: #333;
    white-space: nowrap;
}

th {
    background: #cfe78a;
    font-weight: 700;
}

.empty-row {
    color: #777;
}

.resultError {
    color: #d60000;
    font-weight: 700;
}

.arrange-list {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.arrange-item {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 18px;
    color: #333;
}

.today-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 56px;
    height: 34px;
    padding: 0 12px;
    border: 1px solid #e24c4c;
    border-radius: 4px;
    color: #e24c4c;
    font-weight: 700;
    background: #fff;
}

.workday-input {
    width: 80px;
    height: 34px;
    padding: 0 8px;
    border: 1px solid #cfcfcf;
    border-radius: 4px;
    font-size: 16px;
}

.specify-row {
    align-items: center;
}

.specify-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

.mini-time-input {
    width: 54px;
    height: 34px;
    border: 1px solid #cfcfcf;
    border-radius: 4px;
    text-align: center;
    font-size: 16px;
}

.hint-text {
    color: #666;
    font-size: 15px;
}

.footer-bar {
    display: flex;
    justify-content: center;
    padding-top: 10px;
}

.save-btn {
    min-width: 120px;
    height: 44px;
    border: none;
    border-radius: 4px;
    background: #14a44d;
    color: #fff;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
}

.save-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}
</style>