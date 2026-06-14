<script setup lang="ts">
const startDate = defineModel<string>('startDate', { required: true })
const startClock = defineModel<string>('startClock', { required: true })
const endDate = defineModel<string>('endDate', { required: true })
const endClock = defineModel<string>('endClock', { required: true })

defineProps<{
    loading: boolean
}>()

const emit = defineEmits<{
    query: []
}>()
</script>

<template>
    <div class="query-area">
        <div class="query-row">
            <label class="query-label">查詢日期：</label>

            <input v-model="startDate" type="date" class="date-input" />
            <input v-model="startClock" type="time" step="1" class="time-input" />

            <span class="tilde">～</span>

            <input v-model="endDate" type="date" class="date-input" />
            <input v-model="endClock" type="time" step="1" class="time-input" />

            <button type="button" class="search-btn" :disabled="loading" @click="emit('query')">
                {{ loading ? '查詢中' : '查詢' }}
            </button>
        </div>
    </div>
</template>

<style scoped>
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
</style>