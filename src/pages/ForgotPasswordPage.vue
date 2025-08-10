<template>
  <q-page class="flex flex-center bg-gradient-to-br from-orange-500 to-red-600 min-h-screen">
    <div class="q-pa-md" style="max-width: 400px; width: 100%;">
      <q-card class="q-pa-lg shadow-lg">
        <q-card-section class="text-center">
          <div class="text-h4 text-weight-bold text-primary q-mb-md">
            <q-icon name="lock_reset" size="2em" class="q-mr-sm" />
            Recuperar Senha
          </div>
          <div class="text-body1 text-grey-7 q-mb-lg">
            Digite seu email para receber instruções de recuperação de senha
          </div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="handleForgotPassword" class="q-gutter-md">
            <q-input
              v-model="email"
              type="email"
              label="Email"
              outlined
              :rules="[
                val => !!val || 'Email é obrigatório',
                val => /.+@.+\..+/.test(val) || 'Email deve ser válido'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="email" />
              </template>
            </q-input>

            <q-btn
              type="submit"
              color="primary"
              label="Enviar Instruções"
              class="full-width q-mt-md"
              size="lg"
              :loading="authStore.loading"
              :disable="authStore.loading"
            />
          </q-form>
        </q-card-section>

        <q-card-section class="text-center">
          <div class="text-body2 text-grey-6">
            Lembrou da senha?
            <q-btn
              flat
              no-caps
              color="primary"
              label="Fazer login"
              @click="$router.push('/auth/login')"
              class="q-ml-xs"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')

const handleForgotPassword = async () => {
  const result = await authStore.requestPasswordReset(email.value)

  if (result.success) {
    // Redirecionar para login após sucesso
    setTimeout(() => {
      router.push('/auth/login')
    }, 3000)
  }
}
</script>

<style scoped>
.bg-gradient-to-br {
  background: linear-gradient(to bottom right, #f97316, #dc2626);
}
</style>
