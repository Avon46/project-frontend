<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppointFooterActions from '@/components/appoint/AppointFooterActions.vue'
import ArrangeModeForm from '@/components/appoint/ArrangeModeForm.vue'
import AppointResultTable from '@/components/appoint/AppointResultTable.vue'
import AppointQueryForm from '@/components/appoint/AppointQueryForm.vue'

import { useAppointQuery } from '@/composables/useAppointQuery'
import { useAppointSave } from '@/composables/useAppointSave'

import type { ArrangeMode } from '@/types/appoint'

const {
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
} = useAppointQuery()
const router = useRouter()
const arrangeMode = ref<ArrangeMode>('TODAY')
const workdayCount = ref<number>(0)
const specifyDate = ref('')
const specifyHour = ref('09')
const specifyMinute = ref('00')
const specifySecond = ref('00')
const { saving, handleSave } = useAppointSave({
    appointList,
    arrangeMode,
    workdayCount,
    specifyDate,
    specifyHour,
    specifyMinute,
    specifySecond,
    sortByRecallTime,
    handleQuery,
})

onMounted(() => {
    setDefaultQueryTime()
})

function handleLogout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('tokenType')
    localStorage.removeItem('cathayNo')

    router.push('/login')
}

</script>

<template>
    <div class="page-wrap">
        <div class="popup-card">
            <div class="popup-header">
                <h1>重新安排約訪時間</h1>

                <button type="button" class="logout-btn" @click="handleLogout">
                    登出
                </button>
            </div>

            <div class="popup-body">
                <section class="block">
                    <h2 class="green-title">尚未完成約訪名單如下：</h2>

                    <AppointQueryForm v-model:start-date="startDate" v-model:start-clock="startClock"
                        v-model:end-date="endDate" v-model:end-clock="endClock" :loading="loading"
                        @query="handleQuery" />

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

                    <AppointResultTable v-model:items="appointList" />
                </section>

                <section class="block">
                    <h2 class="green-title">重新設定安排方式：</h2>

                    <ArrangeModeForm v-model:arrange-mode="arrangeMode" v-model:workday-count="workdayCount"
                        v-model:specify-date="specifyDate" v-model:specify-hour="specifyHour"
                        v-model:specify-minute="specifyMinute" v-model:specify-second="specifySecond" />
                </section>

                <AppointFooterActions :saving="saving" @save="handleSave" />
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

.logout-btn {
    position: absolute;
    right: 20px;
    top: 18px;
    border: none;
    border-radius: 4px;
    background: #777;
    color: white;
    font-size: 15px;
    font-weight: 700;
    padding: 8px 14px;
    cursor: pointer;
}

.logout-btn:hover {
    opacity: 0.85;
}
</style>