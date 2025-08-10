<template>
  <q-page padding>
    <div class="row justify-center">
      <div class="col-12 col-md-8 col-lg-6">
        <q-card class="q-pa-lg">
          <q-card-section>
            <div class="text-h4 text-weight-bold text-primary q-mb-md">
              <q-icon name="person" size="1.5em" class="q-mr-sm" />
              Meu Perfil
            </div>
          </q-card-section>

          <q-card-section>
            <q-form @submit="handleUpdateProfile" class="q-gutter-md">
              <div class="row q-gutter-md">
                <div class="col">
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
                </div>
              </div>

              <div class="row q-gutter-md">
                <div class="col">
                  <q-input
                    v-model="form.email"
                    label="Email"
                    outlined
                    readonly
                    hint="Email não pode ser alterado"
                  >
                    <template v-slot:prepend>
                      <q-icon name="email" />
                    </template>
                  </q-input>
                </div>
              </div>

              <div class="row q-gutter-md">
                <div class="col">
                  <q-input
                    v-model="form.nif"
                    label="NIF"
                    outlined
                    readonly
                    hint="NIF não pode ser alterado"
                  >
                    <template v-slot:prepend>
                      <q-icon name="badge" />
                    </template>
                  </q-input>
                </div>
              </div>

              <div class="row q-gutter-md">
                <div class="col">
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
                </div>
              </div>

              <div class="row q-gutter-md">
                <div class="col">
                  <q-input
                    v-model="form.tipo_usuario"
                    label="Tipo de Usuário"
                    outlined
                    readonly
                    hint="Tipo de usuário não pode ser alterado"
                  >
                    <template v-slot:prepend>
                      <q-icon name="group" />
                    </template>
                  </q-input>
                </div>
              </div>

              <div class="row q-gutter-md q-mt-md">
                <div class="col">
                  <q-btn
                    type="submit"
                    color="primary"
                    label="Atualizar Perfil"
                    :loading="authStore.loading"
                    :disable="authStore.loading"
                  />
                  <q-btn
                    flat
                    color="secondary"
                    label="Alterar Senha"
                    class="q-ml-md"
                    @click="showChangePassword = true"
                  />
                </div>
              </div>
            </q-form>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Dialog para alterar senha -->
    <q-dialog v-model="showChangePassword" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Alterar Senha</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="handleChangePassword" class="q-gutter-md">
            <q-input
              v-model="passwordForm.senhaAtual"
              :type="showCurrentPassword ? 'text' : 'password'"
              label="Senha Atual"
              outlined
              :rules="[val => !!val || 'Senha atual é obrigatória']"
              lazy-rules
            >
              <template v-slot:append>
                <q-icon
                  :name="showCurrentPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showCurrentPassword = !showCurrentPassword"
                />
              </template>
            </q-input>

            <q-input
              v-model="passwordForm.novaSenha"
              :type="showNewPassword ? 'text' : 'password'"
              label="Nova Senha"
              outlined
              :rules="passwordRules"
              lazy-rules
            >
              <template v-slot:append>
                <q-icon
                  :name="showNewPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showNewPassword = !showNewPassword"
                />
              </template>
            </q-input>

            <q-input
              v-model="passwordForm.confirmarNovaSenha"
              :type="showConfirmNewPassword ? 'text' : 'password'"
              label="Confirmar Nova Senha"
              outlined
              :rules="[
                val => !!val || 'Confirmação de senha é obrigatória',
                val => val === passwordForm.novaSenha || 'Senhas não coincidem'
              ]"
              lazy-rules
            >
              <template v-slot:append>
                <q-icon
                  :name="showConfirmNewPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showConfirmNewPassword = !showConfirmNewPassword"
                />
              </template>
            </q-input>

            <q-card-actions align="right" class="text-primary">
              <q-btn flat label="Cancelar" @click="closeChangePasswordDialog" />
              <q-btn
                type="submit"
                flat
                label="Alterar"
                :loading="authStore.loading"
                :disable="authStore.loading"
              />
            </q-card-actions>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from 'src/stores/auth'

const authStore = useAuthStore()

const showChangePassword = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmNewPassword = ref(false)

const form = reactive({
  nome: '',
  email: '',
  nif: '',
  telefone: '',
  tipo_usuario: ''
})

const passwordForm = reactive({
  senhaAtual: '',
  novaSenha: '',
  confirmarNovaSenha: ''
})

const passwordRules = [
  val => !!val || 'Senha é obrigatória',
  val => val.length >= 8 || 'Senha deve ter pelo menos 8 caracteres',
  val => /(?=.*[a-z])/.test(val) || 'Senha deve conter pelo menos uma letra minúscula',
  val => /(?=.*[A-Z])/.test(val) || 'Senha deve conter pelo menos uma letra maiúscula',
  val => /(?=.*\d)/.test(val) || 'Senha deve conter pelo menos um número'
]

onMounted(async () => {
  await loadProfile()
})

const loadProfile = async () => {
  if (authStore.user) {
    form.nome = authStore.user.nome
    form.email = authStore.user.email
    form.nif = authStore.user.nif
    form.telefone = authStore.user.telefone
    form.tipo_usuario = authStore.user.tipo_usuario
  } else {
    await authStore.getProfile()
    if (authStore.user) {
      form.nome = authStore.user.nome
      form.email = authStore.user.email
      form.nif = authStore.user.nif
      form.telefone = authStore.user.telefone
      form.tipo_usuario = authStore.user.tipo_usuario
    }
  }
}

const handleUpdateProfile = async () => {
  const result = await authStore.updateProfile({
    nome: form.nome,
    telefone: form.telefone
  })

  if (result.success) {
    await loadProfile()
  }
}

const handleChangePassword = async () => {
  const result = await authStore.changePassword(
    passwordForm.senhaAtual,
    passwordForm.novaSenha
  )

  if (result.success) {
    closeChangePasswordDialog()
  }
}

const closeChangePasswordDialog = () => {
  showChangePassword.value = false
  passwordForm.senhaAtual = ''
  passwordForm.novaSenha = ''
  passwordForm.confirmarNovaSenha = ''
}
</script>
