<script setup lang="ts">
import type { AppointItem } from '@/types/appoint'

const items = defineModel<AppointItem[]>('items', { required: true })
</script>

<template>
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
                <tr v-if="items.length === 0">
                    <td colspan="8" class="empty-row">尚未查詢資料</td>
                </tr>

                <tr v-for="item in items" :key="item.sno">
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
</template>

<style scoped>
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
</style>