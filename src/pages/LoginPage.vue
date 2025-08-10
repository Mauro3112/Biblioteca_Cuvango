<template>
  <q-page class="flex flex-center bg-gradient-to-br from-blue-500 to-purple-600 min-h-screen">
    <div class="q-pa-md" style="max-width: 400px; width: 100%;">
      <q-card class="q-pa-lg shadow-lg">
        <q-card-section class="text-center">
          <div class="text-h4 text-weight-bold text-primary q-mb-md">
            <q-icon name="local_library" size="2em" class="q-mr-sm" />
            Biblioteca
            <p class="text-caption text-grey-6 q-mb-lg" style="margin-top: -30px; margin-left: 80px; font-size: 0.7rem; margin-top: -12px; text-transform: uppercase; letter-spacing: 1px;">
            Municipal do Cuvango
          </p>
          </div>


          <div class="text-h6 text-grey-7 q-mb-lg">
            Faça login em sua conta
          </div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="handleLogin" class="q-gutter-md">
            <q-input
              v-model="form.email"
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

            <q-input
              v-model="form.senha"
              :type="showPassword ? 'text' : 'password'"
              label="Senha"
              outlined
              :rules="[val => !!val || 'Senha é obrigatória']"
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

            <div class="row justify-between items-center">
              <q-checkbox
                v-model="rememberMe"
                label="Lembrar-me"
                color="primary"
              />
              <q-btn
                flat
                no-caps
                color="primary"
                label="Esqueceu a senha?"
                @click="$router.push('/auth/forgot-password')"
              />
            </div>

            <q-btn
              type="submit"
              color="primary"
              label="Entrar"
              class="full-width q-mt-md"
              size="lg"
              :loading="authStore.loading"
              :disable="authStore.loading"
            />
          </q-form>
        </q-card-section>

        <q-card-section class="text-center">
          <div class="text-body2 text-grey-6">
            Não tem uma conta?
            <q-btn
              flat
              no-caps
              color="primary"
              label="Criar conta"
              @click="$router.push('/auth/register')"
              class="q-ml-xs"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const showPassword = ref(false)
const rememberMe = ref(false)

const form = reactive({
  email: '',
  senha: ''
})

const handleLogin = async () => {
  const result = await authStore.login(form)

  if (result.success) {
    // Redirecionar para a página inicial ou página solicitada
    const redirect = router.currentRoute.value.query.redirect || '/'
    router.push(redirect)
  }
}
</script>

<style scoped>
.bg-gradient-to-br {
  background: linear-gradient(to bottom right, #3b82f6, #8b5cf6);
}
</style>
