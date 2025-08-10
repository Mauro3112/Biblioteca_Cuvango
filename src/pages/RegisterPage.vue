<template>
  <q-page class="flex flex-center bg-gradient-to-br from-green-500 to-blue-600 min-h-screen">
    <div class="q-pa-md" style="max-width: 500px; width: 100%;">
      <q-card class="q-pa-lg shadow-lg">
        <q-card-section class="text-center">
          <div class="text-h4 text-weight-bold text-primary q-mb-md">
            <q-icon name="person_add" size="2em" class="q-mr-sm" />
            Criar Conta
          </div>
          <div class="text-h6 text-grey-7 q-mb-lg">
            Junte-se à nossa biblioteca
          </div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="handleRegister" class="q-gutter-md">
            <q-input
              v-model="form.nome"
              label="Nome Completo"
              outlined
              :rules="[
                val => !!val || 'Nome é obrigatório',
                val => val.length >= 2 || 'Nome deve ter pelo menos 2 caracteres'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="person" />
              </template>
            </q-input>

            <q-input
              v-model="form.nif"
              label="NIF (Número de Identificação Fiscal)"
              outlined
              mask="#########"
              :rules="[
                val => !!val || 'NIF é obrigatório',
                val => /^\d{9}$/.test(val) || 'NIF deve ter exatamente 9 dígitos'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>

            <q-input
              v-model="form.telefone"
              label="Telefone"
              outlined
              :rules="[
                val => !!val || 'Telefone é obrigatório',
                val => /^\+?[\d\s\-\(\)]{8,15}$/.test(val) || 'Formato de telefone inválido'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="phone" />
              </template>
            </q-input>

            <q-input
              v-model="form.morada"
              label="Morada (Endereço)"
              outlined
              type="textarea"
              rows="2"
              :rules="[
                val => !val || val.length >= 10 || 'Morada deve ter pelo menos 10 caracteres'
              ]"
              lazy-rules
            >
              <template v-slot:prepend>
                <q-icon name="home" />
              </template>
            </q-input>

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
              label="Confirmar Senha"
              outlined
              :rules="[
                val => !!val || 'Confirmação de senha é obrigatória',
                val => val === form.senha || 'Senhas não coincidem'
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



            <div class="q-mt-md">
              <q-checkbox
                v-model="acceptTerms"
                label="Aceito os termos de uso e política de privacidade"
                color="primary"
                :rules="[val => !!val || 'Você deve aceitar os termos']"
              />
            </div>

            <q-btn
              type="submit"
              color="primary"
              label="Criar Conta"
              class="full-width q-mt-md"
              size="lg"
              :loading="authStore.loading"
              :disable="authStore.loading || !acceptTerms"
            />
          </q-form>
        </q-card-section>

        <q-card-section class="text-center">
          <div class="text-body2 text-grey-6">
            Já tem uma conta?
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const acceptTerms = ref(false)

const form = reactive({
  nome: '',
  nif: '',
  telefone: '',
  morada: '',
  email: '',
  senha: '',
  confirmarSenha: '',
  tipo: 'Leitor'
})



const passwordRules = [
  val => !!val || 'Senha é obrigatória',
  val => val.length >= 8 || 'Senha deve ter pelo menos 8 caracteres',
  val => /(?=.*[a-z])/.test(val) || 'Senha deve conter pelo menos uma letra minúscula',
  val => /(?=.*[A-Z])/.test(val) || 'Senha deve conter pelo menos uma letra maiúscula',
  val => /(?=.*\d)/.test(val) || 'Senha deve conter pelo menos um número'
]

const handleRegister = async () => {
  console.log('Dados do formulário:', form)

  // Verificar se todos os campos obrigatórios estão preenchidos
  if (!form.nome || !form.email || !form.nif || !form.telefone || !form.senha || !form.confirmarSenha) {
    console.error('Campos em falta:', {
      nome: !form.nome,
      email: !form.email,
      nif: !form.nif,
      telefone: !form.telefone,
      senha: !form.senha,
      confirmarSenha: !form.confirmarSenha
    })
    return
  }

  // Enviar todos os dados, incluindo confirmarSenha e morada
  const userData = { ...form }
  console.log('Dados enviados para registro:', { ...userData, senha: '***', confirmarSenha: '***' })

  const result = await authStore.register(userData)
  console.log('Resultado do registro:', result)

  if (result.success) {
    router.push('/')
  }
}
</script>

<style scoped>
.bg-gradient-to-br {
  background: linear-gradient(to bottom right, #10b981, #2563eb);
}
</style>
