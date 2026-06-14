<script setup lang="ts">
import { ref } from 'vue'
import { login } from '@/api/authApi'
import { useRouter } from 'vue-router'
const cathayNo = ref('')
const password = ref('')
const message = ref('')
const loading = ref(false)
const router = useRouter()

async function handleLogin() {
    message.value = ''

    if (!cathayNo.value || !password.value) {
        message.value = '請輸入員編與密碼'
        return
    }

    loading.value = true

    try {
        const response = await login({
            cathayNo: cathayNo.value,
            password: password.value,
        })
        localStorage.setItem('accessToken', response.token)
        localStorage.setItem('tokenType', response.tokenType)
        localStorage.setItem('cathayNo', response.cathayNo)
        await router.push('/upd-time')
        message.value = '登入成功'
        // 暫時直接導頁，之後有 router 再改 router.push('/upd-time')
        window.location.href = '/'
    } catch (error) {
        console.error('登入失敗：', error)
        message.value = '登入失敗，請確認員編或密碼'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="login-page">
        <div class="login-card">
            <h1>系統登入</h1>

            <div class="form-row">
                <label>員編</label>
                <input v-model="cathayNo" type="text" />
            </div>

            <div class="form-row">
                <label>密碼</label>
                <input v-model="password" type="password" />
            </div>

            <p v-if="message" class="message">{{ message }}</p>

            <button type="button" :disabled="loading" @click="handleLogin">
                {{ loading ? '登入中...' : '登入' }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
}

.login-card {
    width: 360px;
    padding: 28px;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 6px;
}

.login-card h1 {
    margin: 0 0 24px;
    text-align: center;
}

.form-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 16px;
}

.form-row label {
    font-weight: 700;
}

.form-row input {
    height: 38px;
    padding: 0 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
}

.message {
    color: #d60000;
    font-weight: 700;
}

button {
    width: 100%;
    height: 40px;
    border: none;
    border-radius: 4px;
    background: #14a44d;
    color: white;
    font-weight: 700;
    cursor: pointer;
}

button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}
</style>