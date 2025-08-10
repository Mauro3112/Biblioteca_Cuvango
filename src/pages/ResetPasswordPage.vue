<template>
  <q-page class="flex flex-center bg-gradient-to-br from-purple-500 to-pink-600 min-h-screen">
    <div class="q-pa-md" style="max-width: 400px; width: 100%;">
      <q-card class="q-pa-lg shadow-lg">
        <q-card-section class="text-center">
          <div class="text-h4 text-weight-bold text-primary q-mb-md">
            <q-icon name="lock_open" size="2em" class="q-mr-sm" />
            Nova Senha
          </div>
          <div class="text-body1 text-grey-7 q-mb-lg">
            Digite sua nova senha
          </div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="handleResetPassword" class="q-gutter-md">
            <q-input
              v-model="form.novaSenha"
              :type="showPassword ? 'text' : 'password'"
              label="Nova Senha"
              outlined
              :rules="passwordRules"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>
              <template v-slot:append>
                <q-icon
                  :name="showPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <q-input
              v-model="form.confirmarSenha"
              :type="showConfirmPassword ? 'text' : 'password'"
              label="Confirmar Nova Senha"
              outlined
              :rules="[
                val => !!val || 'Confirmação de senha é obrigatória',
                val => val === form.novaSenha || 'Senhas não coincidem'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>
              <template v-slot:append>
                <q-icon
                  :name="showConfirmPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showConfirmPassword = !showConfirmPassword"
                />
              </template>
            </q-input>

            <q-btn
              type="submit"
              color="primary"
              label="Redefinir Senha"
              class="full-width q-mt-md"
              size="lg"
              :loading="authStore.loading"
              :disable="authStore.loading"
            />
          </q-form>
        </q-card-section>

        <q-card-section class="text-center">
          <div class="text-body2 text-grey-6">
            <q-btn
              flat
              no-caps
              color="primary"
              label="Voltar ao login"
              @click="$router.push('/auth/login')"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { Notify } from 'quasar'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const token = ref('')

const form = reactive({
  novaSenha: '',
  confirmarSenha: ''
})

const passwordRules = [
  val => !!val || 'Senha é obrigatória',
  val => val.length >= 8 || 'Senha deve ter pelo menos 8 caracteres',
  val => /(?=.*[a-z])/.test(val) || 'Senha deve conter pelo menos uma letra minúscula',
  val => /(?=.*[A-Z])/.test(val) || 'Senha deve conter pelo menos uma letra maiúscula',
  val => /(?=.*\d)/.test(val) || 'Senha deve conter pelo menos um número'
]

onMounted(() => {
  token.value = route.params.token
  if (!token.value) {
    Notify.create({
      type: 'negative',
      message: 'Token de recuperação inválido',
      position: 'top'
    })
    router.push('/auth/login')
  }
})

const handleResetPassword = async () => {
  const result = await authStore.resetPassword(token.value, form.novaSenha)

  if (result.success) {
    setTimeout(() => {
      router.push('/auth/login')
    }, 2000)
  }
}
</script>

<style scoped>
.bg-gradient-to-br {
  background: linear-gradient(to bottom right, #8b5cf6, #ec4899);
}
</style>
