<script setup lang="ts">
import type { ArrangeMode } from '@/types/appoint'

const arrangeMode = defineModel<ArrangeMode>('arrangeMode', { required: true })
const workdayCount = defineModel<number>('workdayCount', { required: true })
const specifyDate = defineModel<string>('specifyDate', { required: true })
const specifyHour = defineModel<string>('specifyHour', { required: true })
const specifyMinute = defineModel<string>('specifyMinute', { required: true })
const specifySecond = defineModel<string>('specifySecond', { required: true })
</script>

<template>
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

            <input v-model="specifyDate" type="date" class="date-input" :disabled="arrangeMode !== 'SPECIFY'" />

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
</template>

<style scoped>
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

.date-input {
    width: 160px;
    height: 40px;
    line-height: 40px;
    padding: 0 10px;
    border: 1px solid #cfcfcf;
    border-radius: 4px;
    font-size: 16px;
    box-sizing: border-box;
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
</style>