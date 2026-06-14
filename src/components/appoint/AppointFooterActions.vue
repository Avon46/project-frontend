<script setup lang="ts">
defineProps<{
    saving: boolean
}>()

const emit = defineEmits<{
    save: []
}>()
</script>

<template>
    <div class="footer-bar">
        <button type="button" class="save-btn" :disabled="saving" @click="emit('save')">
            {{ saving ? '儲存中...' : '儲存' }}
        </button>
    </div>
</template>

<style scoped>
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