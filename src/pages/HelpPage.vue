<template>
  <q-page class="help-page-premium">
    <div class="help-container-premium">
      <!-- Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="help_center" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Central de Ajuda
                    <span class="title-accent">Premium</span>
                  </h1>
                  <p class="subtitle">Encontre respostas, tutoriais e suporte para aproveitar ao máximo sua biblioteca digital</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ filteredFAQs.length }}</span>
                      <span class="stat-label">perguntas frequentes</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ tutorials.length }}</span>
                      <span class="stat-label">tutoriais</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">24/7</span>
                      <span class="stat-label">suporte</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="header-actions">
                <q-btn
                  color="white"
                  text-color="primary"
                  icon="contact_support"
                  label="Contato"
                  @click="scrollToContact"
                  class="header-btn"
                />
                <q-btn
                  flat
                  color="white"
                  icon="video_library"
                  label="Tutoriais"
                  @click="activeTab = 'tutorials'"
                  class="header-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Search Section Premium -->
      <div class="search-section-premium">
        <q-card class="search-card-premium">
          <div class="search-card-background"></div>
          <q-card-section class="search-content">
            <div class="search-header">
              <h3 class="search-title">
                <q-icon name="search" class="q-mr-sm" />
                Como podemos ajudar?
              </h3>
            </div>
            <div class="main-search-row">
              <div class="search-input-container">
                <q-input
                  v-model="searchQuery"
                  placeholder="Digite sua dúvida ou problema..."
                  outlined
                  clearable
                  class="main-search-input"
                  @keyup.enter="searchHelp"
                >
                  <template v-slot:prepend>
                    <q-icon name="search" class="search-input-icon" />
                  </template>
                  <template v-slot:append>
                    <q-btn
                      round
                      dense
                      flat
                      icon="mic"
                      class="voice-search-btn"
                      @click="startVoiceSearch"
                    >
                      <q-tooltip>Busca por voz</q-tooltip>
                    </q-btn>
                  </template>
                </q-input>
              </div>
              <div class="quick-actions">
                <q-btn
                  color="primary"
                  label="Buscar"
                  icon="search"
                  @click="searchHelp"
                  class="search-btn-premium"
                  :loading="searchLoading"
                />
              </div>
            </div>
            <!-- Quick Access Buttons -->
            <div class="quick-access">
              <q-btn
                v-for="quickAction in quickActions"
                :key="quickAction.id"
                flat
                :icon="quickAction.icon"
                :label="quickAction.label"
                @click="handleQuickAction(quickAction)"
                class="quick-action-btn"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Navigation Tabs Premium -->
      <div class="tabs-section-premium">
        <q-tabs
          v-model="activeTab"
          class="tabs-premium"
          indicator-color="primary"
          active-color="primary"
          align="justify"
        >
          <q-tab name="faq" icon="quiz" label="FAQ" />
          <q-tab name="tutorials" icon="play_circle" label="Tutoriais" />
          <q-tab name="guides" icon="menu_book" label="Guias" />
          <q-tab name="troubleshooting" icon="build" label="Problemas" />
          <q-tab name="contact" icon="contact_support" label="Contato" />
        </q-tabs>
      </div>

      <!-- Content Sections -->
      <div class="content-section-premium">
        <q-tab-panels v-model="activeTab" animated class="tab-panels-premium">

          <!-- FAQ Section -->
          <q-tab-panel name="faq" class="faq-panel">
            <div class="section-header">
              <h2 class="section-title">Perguntas Frequentes</h2>
              <p class="section-subtitle">Respostas para as dúvidas mais comuns dos usuários</p>
            </div>

            <div class="faq-categories">
              <q-btn-group class="category-filters">
                <q-btn
                  v-for="category in faqCategories"
                  :key="category.id"
                  :label="category.name"
                  :color="selectedFaqCategory === category.id ? 'primary' : 'grey-3'"
                  :text-color="selectedFaqCategory === category.id ? 'white' : 'grey-8'"
                  @click="selectedFaqCategory = category.id"
                  class="category-btn"
                />
              </q-btn-group>
            </div>

            <div class="faq-list">
              <q-expansion-item
                v-for="(faq, index) in filteredFAQs"
                :key="faq.id"
                :icon="faq.icon"
                :label="faq.question"
                class="faq-item"
                :style="{ '--delay': index * 50 + 'ms' }"
              >
                <template v-slot:header>
                  <div class="faq-header">
                    <q-icon :name="faq.icon" class="faq-icon" />
                    <div class="faq-question">{{ faq.question }}</div>
                    <q-chip
                      v-if="faq.popular"
                      color="orange"
                      text-color="white"
                      size="sm"
                      icon="trending_up"
                      label="Popular"
                    />
                  </div>
                </template>
                <q-card class="faq-answer-card">
                  <q-card-section>
                    <div class="faq-answer" v-html="faq.answer"></div>
                    <div v-if="faq.related" class="related-links">
                      <div class="related-title">Artigos relacionados:</div>
                      <q-chip
                        v-for="related in faq.related"
                        :key="related"
                        clickable
                        color="blue-1"
                        text-color="blue-8"
                        :label="related"
                        @click="searchQuery = related"
                        class="related-chip"
                      />
                    </div>
                    <div class="faq-actions">
                      <q-btn
                        flat
                        size="sm"
                        icon="thumb_up"
                        label="Útil"
                        @click="rateFAQ(faq.id, true)"
                        :color="faq.userRating === true ? 'green' : 'grey'"
                      />
                      <q-btn
                        flat
                        size="sm"
                        icon="thumb_down"
                        label="Não útil"
                        @click="rateFAQ(faq.id, false)"
                        :color="faq.userRating === false ? 'red' : 'grey'"
                      />
                    </div>
                  </q-card-section>
                </q-card>
              </q-expansion-item>
            </div>
          </q-tab-panel>

          <!-- Tutorials Section -->
          <q-tab-panel name="tutorials" class="tutorials-panel">
            <div class="section-header">
              <h2 class="section-title">Tutoriais em Vídeo</h2>
              <p class="section-subtitle">Aprenda a usar todas as funcionalidades do sistema</p>
            </div>

            <div class="tutorials-grid">
              <q-card
                v-for="(tutorial, index) in tutorials"
                :key="tutorial.id"
                class="tutorial-card"
                :style="{ '--delay': index * 100 + 'ms' }"
                @click="playTutorial(tutorial)"
              >
                <div class="tutorial-thumbnail">
                  <q-img
                    :src="tutorial.thumbnail"
                    :ratio="16/9"
                    class="thumbnail-img"
                  >
                    <template v-slot:error>
                      <div class="thumbnail-error">
                        <q-icon name="play_circle" size="3rem" />
                      </div>
                    </template>
                  </q-img>
                  <div class="play-overlay">
                    <q-btn
                      round
                      color="primary"
                      icon="play_arrow"
                      size="lg"
                      class="play-btn"
                    />
                  </div>
                  <div class="duration-badge">{{ tutorial.duration }}</div>
                </div>
                <q-card-section class="tutorial-info">
                  <h4 class="tutorial-title">{{ tutorial.title }}</h4>
                  <p class="tutorial-description">{{ tutorial.description }}</p>
                  <div class="tutorial-meta">
                    <q-chip
                      :color="tutorial.difficulty === 'Básico' ? 'green' : tutorial.difficulty === 'Intermediário' ? 'orange' : 'red'"
                      text-color="white"
                      size="sm"
                      :label="tutorial.difficulty"
                    />
                    <span class="views">{{ tutorial.views }} visualizações</span>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </q-tab-panel>

          <!-- Guides Section -->
          <q-tab-panel name="guides" class="guides-panel">
            <div class="section-header">
              <h2 class="section-title">Guias Completos</h2>
              <p class="section-subtitle">Documentação detalhada para todas as funcionalidades</p>
            </div>

            <div class="guides-list">
              <q-card
                v-for="(guide, index) in guides"
                :key="guide.id"
                class="guide-card"
                :style="{ '--delay': index * 75 + 'ms' }"
                @click="openGuide(guide)"
              >
                <q-card-section class="guide-content">
                  <div class="guide-header">
                    <q-icon :name="guide.icon" class="guide-icon" />
                    <div class="guide-info">
                      <h4 class="guide-title">{{ guide.title }}</h4>
                      <p class="guide-description">{{ guide.description }}</p>
                      <div class="guide-details">
                        <q-chip
                          :color="guide.difficulty === 'Básico' ? 'green' : guide.difficulty === 'Intermediário' ? 'orange' : 'red'"
                          text-color="white"
                          size="sm"
                          :label="guide.difficulty"
                          icon="signal_cellular_alt"
                        />
                        <q-chip
                          color="blue-grey"
                          text-color="white"
                          size="sm"
                          :label="guide.estimatedTime"
                          icon="schedule"
                        />
                        <q-chip
                          color="blue"
                          text-color="white"
                          size="sm"
                          :label="`${guide.steps} passos`"
                          icon="list"
                        />
                      </div>
                      <div v-if="getGuideProgress(guide.id) > 0" class="guide-progress">
                        <q-linear-progress
                          :value="getGuideProgress(guide.id) / 100"
                          color="primary"
                          size="6px"
                          rounded
                          class="progress-bar-mini"
                        />
                        <span class="progress-text-mini">{{ getGuideProgress(guide.id) }}% concluído</span>
                      </div>
                    </div>
                    <div class="guide-meta">
                      <q-icon name="arrow_forward_ios" class="arrow-icon" />
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </q-tab-panel>

          <!-- Troubleshooting Section -->
          <q-tab-panel name="troubleshooting" class="troubleshooting-panel">
            <div class="section-header">
              <h2 class="section-title">Solução de Problemas</h2>
              <p class="section-subtitle">Resolva os problemas mais comuns rapidamente</p>
            </div>

            <div class="troubleshooting-wizard">
              <q-card class="wizard-card">
                <q-card-section>
                  <h4 class="wizard-title">Assistente de Diagnóstico</h4>
                  <p class="wizard-description">Responda algumas perguntas para encontrar a solução do seu problema</p>
                  <q-btn
                    color="primary"
                    label="Iniciar Diagnóstico"
                    icon="psychology"
                    @click="startDiagnostic"
                    class="wizard-btn"
                  />
                </q-card-section>
              </q-card>
            </div>

            <div class="common-issues">
              <h4 class="issues-title">Problemas Comuns</h4>
              <div class="issues-grid">
                <q-card
                  v-for="(issue, index) in commonIssues"
                  :key="issue.id"
                  class="issue-card"
                  :style="{ '--delay': index * 50 + 'ms' }"
                  @click="showIssueSolution(issue)"
                >
                  <q-card-section class="issue-content">
                    <q-icon :name="issue.icon" :color="issue.severity" class="issue-icon" />
                    <div class="issue-info">
                      <h5 class="issue-title">{{ issue.title }}</h5>
                      <p class="issue-description">{{ issue.description }}</p>
                    </div>
                    <q-btn
                      flat
                      round
                      icon="arrow_forward"
                      color="primary"
                      class="solution-btn"
                    />
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </q-tab-panel>

          <!-- Contact Section -->
          <q-tab-panel name="contact" class="contact-panel">
            <div class="section-header">
              <h2 class="section-title">Entre em Contato</h2>
              <p class="section-subtitle">Nossa equipe está aqui para ajudar você</p>
            </div>

            <div class="contact-options">
              <div class="contact-grid">
                <q-card
                  v-for="(contact, index) in contactOptions"
                  :key="contact.id"
                  class="contact-card"
                  :style="{ '--delay': index * 100 + 'ms' }"
                  @click="handleContact(contact)"
                >
                  <q-card-section class="contact-content">
                    <q-icon :name="contact.icon" :color="contact.color" class="contact-icon" />
                    <h4 class="contact-title">{{ contact.title }}</h4>
                    <p class="contact-description">{{ contact.description }}</p>
                    <div class="contact-info">
                      <span class="contact-detail">{{ contact.detail }}</span>
                      <span class="contact-time">{{ contact.availability }}</span>
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>

            <div class="contact-form-section">
              <q-card class="contact-form-card">
                <q-card-section>
                  <h4 class="form-title">Envie uma Mensagem</h4>
                  <q-form @submit.prevent="submitContactForm" class="contact-form">
                    <div class="form-row">
                      <q-input
                        v-model="contactForm.name"
                        label="Nome completo"
                        outlined
                        required
                        class="form-input"
                      />
                      <q-input
                        v-model="contactForm.email"
                        label="E-mail"
                        type="email"
                        outlined
                        required
                        class="form-input"
                      />
                    </div>
                    <q-select
                      v-model="contactForm.subject"
                      :options="subjectOptions"
                      label="Assunto"
                      outlined
                      required
                      class="form-input"
                    />
                    <q-input
                      v-model="contactForm.message"
                      label="Mensagem"
                      type="textarea"
                      rows="4"
                      outlined
                      required
                      class="form-input"
                    />
                    <div class="form-actions">
                      <q-btn
                        type="submit"
                        color="primary"
                        label="Enviar Mensagem"
                        icon="send"
                        :loading="submittingForm"
                        class="submit-btn"
                      />
                    </div>
                  </q-form>
                </q-card-section>
              </q-card>
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>

    <!-- Dialogs -->
    <!-- Tutorial Dialog -->
    <q-dialog v-model="showTutorialDialog" class="tutorial-dialog">
      <q-card class="tutorial-dialog-card">
        <q-card-section class="dialog-header">
          <h4>{{ selectedTutorial?.title }}</h4>
          <q-btn flat round icon="close" v-close-popup />
        </q-card-section>
        <q-card-section class="dialog-content">
          <div class="video-container">
            <iframe
              v-if="selectedTutorial?.videoUrl"
              :src="selectedTutorial.videoUrl"
              width="100%"
              height="315"
              frameborder="0"
              allowfullscreen
            ></iframe>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Issue Solution Dialog -->
    <q-dialog v-model="showSolutionDialog" class="solution-dialog">
      <q-card class="solution-dialog-card">
        <q-card-section class="dialog-header">
          <div class="solution-header">
            <q-icon :name="selectedIssue?.icon" :color="selectedIssue?.severity" size="2rem" />
            <h4>{{ selectedIssue?.title }}</h4>
          </div>
          <q-btn flat round icon="close" v-close-popup />
        </q-card-section>
        <q-card-section class="dialog-content">
          <div v-if="selectedIssue" class="solution-content">
            <p class="issue-problem">{{ selectedIssue.fullDescription }}</p>
            <div class="solution-steps">
              <h5>Solução:</h5>
              <ol class="steps-list">
                <li v-for="step in selectedIssue.solution" :key="step" v-html="step"></li>
              </ol>
            </div>
            <div v-if="selectedIssue.prevention" class="prevention-tips">
              <h5>Como prevenir:</h5>
              <ul class="tips-list">
                <li v-for="tip in selectedIssue.prevention" :key="tip" v-html="tip"></li>
              </ul>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Guide Dialog -->
    <q-dialog v-model="showGuideDialog" class="guide-dialog" maximized transition-show="slide-up" transition-hide="slide-down">
      <q-card class="guide-dialog-card">
        <!-- Header do Guia -->
        <q-card-section class="guide-dialog-header">
          <div class="guide-header-content">
            <div class="guide-title-section">
              <q-icon :name="selectedGuide?.icon" class="guide-main-icon" />
              <div class="guide-title-text">
                <h3>{{ selectedGuide?.title }}</h3>
                <p class="guide-description">{{ selectedGuide?.description }}</p>
                <div class="guide-meta">
                  <q-chip color="primary" text-color="white" size="sm">
                    <q-icon name="schedule" class="q-mr-xs" />
                    {{ selectedGuide?.estimatedTime }}
                  </q-chip>
                  <q-chip
                    :color="selectedGuide?.difficulty === 'Básico' ? 'green' : selectedGuide?.difficulty === 'Intermediário' ? 'orange' : 'red'"
                    text-color="white"
                    size="sm"
                  >
                    <q-icon name="signal_cellular_alt" class="q-mr-xs" />
                    {{ selectedGuide?.difficulty }}
                  </q-chip>
                  <q-chip color="blue-grey" text-color="white" size="sm">
                    <q-icon name="update" class="q-mr-xs" />
                    Atualizado em {{ new Date(selectedGuide?.lastUpdated).toLocaleDateString('pt-BR') }}
                  </q-chip>
                </div>
              </div>
            </div>
            <div class="guide-header-actions">
              <q-linear-progress
                v-if="selectedGuide"
                :value="getGuideProgress(selectedGuide.id) / 100"
                color="primary"
                size="8px"
                rounded
                class="progress-bar"
              />
              <div class="progress-text">
                {{ selectedGuide ? getGuideProgress(selectedGuide.id) : 0 }}% concluído
              </div>
              <q-btn flat round icon="close" v-close-popup class="close-btn" />
            </div>
          </div>
        </q-card-section>

        <!-- Conteúdo do Guia -->
        <q-card-section class="guide-dialog-content">
          <div class="guide-layout">
            <!-- Menu Lateral de Seções -->
            <div class="guide-sidebar">
              <div class="sidebar-header">
                <h4>Conteúdo do Guia</h4>
              </div>
              <q-list class="sections-list">
                <q-item
                  v-for="section in selectedGuide?.content?.sections"
                  :key="section.id"
                  clickable
                  @click="navigateToGuideSection(section)"
                  :class="{
                    'active-section': selectedGuideSection?.id === section.id,
                    'completed-section': isSectionCompleted(selectedGuide?.id, section.id)
                  }"
                  class="section-item"
                >
                  <q-item-section avatar>
                    <q-icon
                      :name="isSectionCompleted(selectedGuide?.id, section.id) ? 'check_circle' : section.icon"
                      :color="isSectionCompleted(selectedGuide?.id, section.id) ? 'green' : 'primary'"
                    />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="section-title">{{ section.title }}</q-item-label>
                    <q-item-label caption class="section-description">{{ section.description }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-chip
                      size="sm"
                      :color="isSectionCompleted(selectedGuide?.id, section.id) ? 'green' : 'grey-4'"
                      :text-color="isSectionCompleted(selectedGuide?.id, section.id) ? 'white' : 'grey-8'"
                      :label="`${section.steps.length} passos`"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
            </div>

            <!-- Conteúdo Principal -->
            <div class="guide-main-content">
              <div v-if="selectedGuideSection" class="section-content">
                <!-- Header da Seção -->
                <div class="section-header-detailed">
                  <div class="section-icon-container">
                    <q-icon :name="selectedGuideSection.icon" class="section-icon" />
                  </div>
                  <div class="section-info">
                    <h2>{{ selectedGuideSection.title }}</h2>
                    <p class="section-desc">{{ selectedGuideSection.description }}</p>
                  </div>
                </div>

                <!-- Passos da Seção -->
                <div class="section-steps">
                                     <div
                     v-for="step in selectedGuideSection.steps"
                     :key="step.step"
                     class="step-item"
                   >
                    <div class="step-number">
                      <span>{{ step.step }}</span>
                    </div>
                    <div class="step-content">
                      <h4 class="step-title">{{ step.title }}</h4>
                      <p class="step-description">{{ step.description }}</p>
                      <div class="step-details">
                        <p>{{ step.details }}</p>
                      </div>
                      <div v-if="step.tips?.length" class="step-tips">
                        <h5>💡 Dicas importantes:</h5>
                        <ul>
                          <li v-for="tip in step.tips" :key="tip">{{ tip }}</li>
                        </ul>
                      </div>
                      <div v-if="step.image" class="step-image">
                        <q-img
                          :src="step.image"
                          :alt="step.title"
                          class="guide-image"
                          fit="contain"
                        >
                          <template v-slot:error>
                            <div class="image-placeholder">
                              <q-icon name="image" size="2rem" />
                              <p>Imagem em breve</p>
                            </div>
                          </template>
                        </q-img>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Navegação entre Seções -->
                <div class="section-navigation">
                  <q-btn
                    v-if="selectedGuide && selectedGuide.content.sections.findIndex(s => s.id === selectedGuideSection.id) > 0"
                    flat
                    icon="arrow_back"
                    label="Seção Anterior"
                    @click="navigateToGuideSection(selectedGuide.content.sections[selectedGuide.content.sections.findIndex(s => s.id === selectedGuideSection.id) - 1])"
                    class="nav-btn"
                  />
                  <q-space />
                  <q-btn
                    v-if="selectedGuide && selectedGuide.content.sections.findIndex(s => s.id === selectedGuideSection.id) < selectedGuide.content.sections.length - 1"
                    flat
                    icon-right="arrow_forward"
                    label="Próxima Seção"
                    @click="navigateToGuideSection(selectedGuide.content.sections[selectedGuide.content.sections.findIndex(s => s.id === selectedGuideSection.id) + 1])"
                    class="nav-btn"
                  />
                  <q-btn
                    v-else-if="selectedGuide && selectedGuide.content.sections.findIndex(s => s.id === selectedGuideSection.id) === selectedGuide.content.sections.length - 1"
                    color="green"
                    icon="check_circle"
                    label="Concluir Guia"
                    @click="markGuideAsCompleted"
                    class="complete-btn"
                  />
                </div>
              </div>

              <!-- FAQ da Seção -->
              <div v-if="selectedGuide?.content?.faq?.length" class="section-faq">
                <h4>Perguntas Frequentes</h4>
                <q-list class="faq-list-mini">
                  <q-expansion-item
                    v-for="faq in selectedGuide.content.faq"
                    :key="faq.question"
                    :label="faq.question"
                    icon="help"
                    class="faq-item-mini"
                  >
                    <div class="faq-answer-mini">{{ faq.answer }}</div>
                  </q-expansion-item>
                </q-list>
              </div>

              <!-- Recursos Adicionais -->
              <div v-if="selectedGuide?.content?.resources?.length" class="section-resources">
                <h4>Recursos Adicionais</h4>
                <div class="resources-grid">
                  <q-card
                    v-for="resource in selectedGuide.content.resources"
                    :key="resource.name"
                    flat
                    bordered
                    clickable
                    @click="downloadGuideResource(resource)"
                    class="resource-card"
                  >
                    <q-card-section class="resource-content">
                      <q-icon :name="resource.icon" size="1.5rem" color="primary" />
                      <div class="resource-info">
                        <div class="resource-name">{{ resource.name }}</div>
                        <div class="resource-type">
                          {{ resource.url.startsWith('#') ? 'Link interno' : resource.url.startsWith('/') ? 'Download' : 'Link externo' }}
                        </div>
                      </div>
                      <q-icon name="launch" class="resource-action" />
                    </q-card-section>
                  </q-card>
                </div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'

const $q = useQuasar()
const router = useRouter()

// Estados reativos
const activeTab = ref('faq')
const searchQuery = ref('')
const searchLoading = ref(false)
const selectedFaqCategory = ref('all')
const showTutorialDialog = ref(false)
const selectedTutorial = ref(null)
const showSolutionDialog = ref(false)
const selectedIssue = ref(null)
const submittingForm = ref(false)
const showGuideDialog = ref(false)
const selectedGuide = ref(null)
const selectedGuideSection = ref(null)
const guideProgress = ref({})

// Form de contato
const contactForm = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
})

// Dados das categorias FAQ
const faqCategories = ref([
  { id: 'all', name: 'Todas' },
  { id: 'account', name: 'Conta' },
  { id: 'books', name: 'Livros' },
  { id: 'loans', name: 'Empréstimos' },
  { id: 'reservations', name: 'Reservas' },
  { id: 'fines', name: 'Multas' },
  { id: 'technical', name: 'Técnico' }
])

// Dados FAQ
const faqs = ref([
  {
    id: 1,
    category: 'account',
    icon: 'person',
    question: 'Como criar uma conta?',
    answer: `
      <p>Para criar uma conta na biblioteca digital, siga estes passos:</p>
      <ol>
        <li>Clique no botão "Cadastrar" na página inicial</li>
        <li>Preencha todos os campos obrigatórios (nome, email, NIF)</li>
        <li>Crie uma senha segura</li>
        <li>Confirme seu email clicando no link enviado</li>
        <li>Faça login com suas credenciais</li>
      </ol>
      <p><strong>Nota:</strong> Você precisará apresentar documentos físicos na biblioteca para ativação completa.</p>
    `,
    popular: true,
    related: ['Como redefinir senha', 'Ativação de conta'],
    userRating: null
  },
  {
    id: 2,
    category: 'books',
    icon: 'menu_book',
    question: 'Como buscar livros no catálogo?',
    answer: `
      <p>Existem várias formas de encontrar livros:</p>
      <ul>
        <li><strong>Busca simples:</strong> Digite o título, autor ou palavra-chave na barra de pesquisa</li>
        <li><strong>Filtros avançados:</strong> Use filtros por categoria, editora, ano de publicação</li>
        <li><strong>Busca por voz:</strong> Clique no ícone do microfone e fale o que procura</li>
        <li><strong>QR Code:</strong> Escaneie o código QR do livro físico</li>
      </ul>
    `,
    popular: true,
    related: ['Reservar livros', 'Disponibilidade'],
    userRating: null
  },
  {
    id: 3,
    category: 'loans',
    icon: 'book',
    question: 'Como emprestar um livro?',
    answer: `
      <p>Para emprestar um livro:</p>
      <ol>
        <li>Encontre o livro desejado no catálogo</li>
        <li>Verifique se está disponível (indicador verde)</li>
        <li>Clique em "Emprestar"</li>
        <li>Confirme o período de empréstimo</li>
        <li>Retire o livro físico na biblioteca em até 24h</li>
      </ol>
      <p><strong>Limite:</strong> Máximo de 3 livros simultaneamente para leitores.</p>
    `,
    popular: false,
    related: ['Renovar empréstimo', 'Devolver livro'],
    userRating: null
  },
  {
    id: 4,
    category: 'reservations',
    icon: 'bookmark_add',
    question: 'Como fazer uma reserva?',
    answer: `
      <p>Quando um livro não está disponível, você pode reservá-lo:</p>
      <ol>
        <li>Clique em "Reservar" no livro indisponível</li>
        <li>Confirme a reserva</li>
        <li>Aguarde notificação quando ficar disponível</li>
        <li>Você terá 48h para retirar após a notificação</li>
      </ol>
      <p><strong>Fila:</strong> As reservas seguem ordem de chegada.</p>
    `,
    popular: false,
    related: ['Cancelar reserva', 'Status da reserva'],
    userRating: null
  },
  {
    id: 5,
    category: 'fines',
    icon: 'payment',
    question: 'Como pagar multas?',
    answer: `
      <p>Para quitar multas pendentes:</p>
      <ol>
        <li>Acesse "Minhas Multas" no menu</li>
        <li>Visualize o valor total devido</li>
        <li>Escolha a forma de pagamento (dinheiro, cartão, transferência)</li>
        <li>Efetue o pagamento na biblioteca ou online</li>
        <li>Guarde o comprovante</li>
      </ol>
      <p><strong>Importante:</strong> Multas impedem novos empréstimos.</p>
    `,
    popular: false,
    related: ['Calcular multa', 'Histórico de pagamentos'],
    userRating: null
  },
  {
    id: 6,
    category: 'technical',
    icon: 'bug_report',
    question: 'O que fazer se o site estiver lento?',
    answer: `
      <p>Se o sistema estiver com lentidão:</p>
      <ol>
        <li>Atualize a página (F5 ou Ctrl+R)</li>
        <li>Limpe o cache do navegador</li>
        <li>Verifique sua conexão com a internet</li>
        <li>Tente usar outro navegador</li>
        <li>Entre em contato conosco se persistir</li>
      </ol>
      <p><strong>Dica:</strong> Use Chrome ou Firefox atualizados para melhor performance.</p>
    `,
    popular: false,
    related: ['Problemas de login', 'Navegadores compatíveis'],
    userRating: null
  }
])

// Ações rápidas
const quickActions = ref([
  //{ id: 1, icon: 'person_add', label: 'Criar Conta', action: 'account' },
  { id: 2, icon: 'search', label: 'Buscar Livros', action: 'search' },
  { id: 3, icon: 'book', label: 'Meus Empréstimos', action: 'loans' },
  //{ id: 4, icon: 'payment', label: 'Pagar Multas', action: 'fines' }
])

// Tutoriais
const tutorials = ref([
  {
    id: 1,
    title: 'Primeiros Passos na Biblioteca Digital',
    description: 'Aprenda a criar sua conta e navegar pelo sistema',
    thumbnail: '/tutorial-1.jpg',
    duration: '5:23',
    difficulty: 'Básico',
    views: '1.2k',
    videoUrl: 'https://www.youtube.com/embed/example1'
  },
  {
    id: 2,
    title: 'Como Buscar e Emprestar Livros',
    description: 'Tutorial completo sobre pesquisa e empréstimos',
    thumbnail: '/tutorial-2.jpg',
    duration: '8:15',
    difficulty: 'Básico',
    views: '856',
    videoUrl: 'https://www.youtube.com/embed/example2'
  },
  {
    id: 3,
    title: 'Gerenciando Reservas e Renovações',
    description: 'Aprenda a fazer reservas e renovar empréstimos',
    thumbnail: '/tutorial-3.jpg',
    duration: '6:45',
    difficulty: 'Intermediário',
    views: '542',
    videoUrl: 'https://www.youtube.com/embed/example3'
  },
  {
    id: 4,
    title: 'Funcionalidades Avançadas',
    description: 'Explore recursos como histórico, favoritos e mais',
    thumbnail: '/tutorial-4.jpg',
    duration: '12:30',
    difficulty: 'Avançado',
    views: '324',
    videoUrl: 'https://www.youtube.com/embed/example4'
  }
])

// Guias
const guides = ref([
  {
    id: 1,
    icon: 'school',
    title: 'Guia do Estudante',
    description: 'Tudo que você precisa saber para usar a biblioteca como estudante',
    steps: 8,
    category: 'user',
    difficulty: 'Básico',
    estimatedTime: '15-20 min',
    lastUpdated: '2024-01-15',
    content: {
      overview: 'Este guia completo foi criado especialmente para estudantes que desejam aproveitar ao máximo os recursos da biblioteca digital. Você aprenderá desde o básico até funcionalidades avançadas.',
      sections: [
        {
          id: 1,
          title: 'Criando sua Conta',
          icon: 'person_add',
          description: 'Como criar e configurar sua conta de estudante',
          steps: [
            {
              step: 1,
              title: 'Acesse a página de registro',
              description: 'Clique em "Criar Conta" na página inicial',
              details: 'Na página principal da biblioteca, localize o botão "Criar Conta" no canto superior direito.',
              tips: ['Use um email válido da sua instituição', 'Guarde bem sua senha'],
              image: '/images/guide-register.png'
            },
            {
              step: 2,
              title: 'Preencha seus dados',
              description: 'Complete o formulário com suas informações pessoais',
              details: 'Forneça nome completo, email institucional, número de matrícula e crie uma senha segura.',
              tips: ['Use uma senha com pelo menos 8 caracteres', 'Inclua números e símbolos'],
              image: '/images/guide-form.png'
            },
            {
              step: 3,
              title: 'Confirme seu email',
              description: 'Verifique sua caixa de entrada e confirme o registro',
              details: 'Um email de confirmação será enviado. Clique no link para ativar sua conta.',
              tips: ['Verifique a pasta de spam', 'O link expira em 24 horas'],
              image: '/images/guide-email.png'
            }
          ]
        },
        {
          id: 2,
          title: 'Navegando pelo Sistema',
          icon: 'explore',
          description: 'Entenda a interface e principais funcionalidades',
          steps: [
            {
              step: 1,
              title: 'Menu Principal',
              description: 'Conheça o menu lateral e suas opções',
              details: 'O menu lateral contém todas as principais funcionalidades: Dashboard, Catálogo, Meus Empréstimos, Reservas e Histórico.',
              tips: ['Use Ctrl+B para abrir/fechar o menu', 'Favoritos aparecem no topo'],
              image: '/images/guide-menu.png'
            },
            {
              step: 2,
              title: 'Barra de Pesquisa',
              description: 'Como buscar livros de forma eficiente',
              details: 'A barra de pesquisa superior permite buscar por título, autor, ISBN ou palavra-chave.',
              tips: ['Use aspas para busca exata', 'Filtros ajudam a refinar resultados'],
              image: '/images/guide-search.png'
            }
          ]
        },
        {
          id: 3,
          title: 'Empréstimos de Livros',
          icon: 'library_books',
          description: 'Como emprestar livros físicos e digitais',
          steps: [
            {
              step: 1,
              title: 'Encontrando Livros',
              description: 'Use os filtros para encontrar o livro desejado',
              details: 'Utilize a busca por categoria, autor, ano de publicação ou disponibilidade para encontrar livros.',
              tips: ['Marque como favorito livros interessantes', 'Verifique se está disponível'],
              image: '/images/guide-catalog.png'
            },
            {
              step: 2,
              title: 'Realizando Empréstimo',
              description: 'Processo completo de empréstimo',
              details: 'Clique em "Emprestar", confirme o período (7, 14 ou 21 dias) e retire na biblioteca.',
              tips: ['Estudantes podem ter até 5 livros simultaneamente', 'Renovação pode ser feita online'],
              image: '/images/guide-loan.png'
            }
          ]
        }
      ],
      faq: [
        {
          question: 'Quantos livros posso emprestar?',
          answer: 'Estudantes podem emprestar até 5 livros simultaneamente por um período de 14 dias.'
        },
        {
          question: 'Posso renovar empréstimos?',
          answer: 'Sim, é possível renovar por mais 7 dias se não houver reservas pendentes para o livro.'
        }
      ],
      resources: [
        { name: 'Regulamento da Biblioteca', url: '/docs/regulamento-estudantes.pdf', icon: 'description' },
        { name: 'Tutorial em Vídeo', url: '#tutorial-estudante', icon: 'play_circle' },
        { name: 'FAQ Estudantes', url: '#faq-estudantes', icon: 'quiz' }
      ]
    }
  },
  {
    id: 2,
    icon: 'work',
    title: 'Guia do Professor',
    description: 'Recursos especiais e privilégios para professores',
    steps: 6,
    category: 'teacher',
    difficulty: 'Intermediário',
    estimatedTime: '10-15 min',
    lastUpdated: '2024-01-10',
    content: {
      overview: 'Como professor, você tem acesso a recursos especiais e privilégios exclusivos. Este guia mostra como aproveitar todas essas funcionalidades.',
      sections: [
        {
          id: 1,
          title: 'Privilégios de Professor',
          icon: 'workspace_premium',
          description: 'Entenda seus direitos especiais no sistema',
          steps: [
            {
              step: 1,
              title: 'Limite Aumentado',
              description: 'Professores podem emprestar até 10 livros simultaneamente',
              details: 'Seu limite é dobrado em relação aos estudantes, permitindo maior acesso ao acervo.',
              tips: ['Prazo estendido de 21 dias', 'Renovação automática quando possível'],
              image: '/images/guide-teacher-limits.png'
            },
            {
              step: 2,
              title: 'Prioridade nas Reservas',
              description: 'Suas reservas têm prioridade sobre estudantes',
              details: 'Em caso de fila de reservas, professores têm preferência no atendimento.',
              tips: ['Notificação prioritária quando disponível', 'Tempo estendido para retirada'],
              image: '/images/guide-priority.png'
            }
          ]
        },
        {
          id: 2,
          title: 'Recursos para Ensino',
          icon: 'school',
          description: 'Ferramentas especiais para atividades acadêmicas',
          steps: [
            {
              step: 1,
              title: 'Listas de Leitura',
              description: 'Crie e compartilhe listas de livros com seus alunos',
              details: 'Organize bibliografias por disciplina e compartilhe com turmas específicas.',
              tips: ['Organize por semestre', 'Inclua prioridades e observações'],
              image: '/images/guide-reading-lists.png'
            },
            {
              step: 2,
              title: 'Reservas em Lote',
              description: 'Reserve múltiplos exemplares para sua turma',
              details: 'Garanta disponibilidade de livros essenciais para todos os alunos da disciplina.',
              tips: ['Solicite com antecedência', 'Considere versões digitais quando disponíveis'],
              image: '/images/guide-bulk-reserve.png'
            }
          ]
        }
      ],
      faq: [
        {
          question: 'Como criar uma lista de leitura?',
          answer: 'Acesse "Recursos do Professor" no menu e selecione "Criar Lista de Leitura".'
        },
        {
          question: 'Posso emprestar livros para pesquisa externa?',
          answer: 'Sim, professores podem solicitar empréstimos para pesquisa fora da instituição.'
        }
      ],
      resources: [
        { name: 'Manual do Professor', url: '/docs/manual-professor.pdf', icon: 'description' },
        { name: 'Formulário Reserva em Lote', url: '/forms/reserva-lote', icon: 'assignment' },
        { name: 'Suporte Acadêmico', url: '#suporte-academico', icon: 'support_agent' }
      ]
    }
  },
  {
    id: 3,
    icon: 'admin_panel_settings',
    title: 'Guia do Bibliotecário',
    description: 'Manual completo para administradores do sistema',
    steps: 12,
    category: 'admin',
    difficulty: 'Avançado',
    estimatedTime: '30-45 min',
    lastUpdated: '2024-01-20',
    content: {
      overview: 'Manual completo para bibliotecários e administradores do sistema. Cobre desde operações básicas até funcionalidades administrativas avançadas.',
      sections: [
        {
          id: 1,
          title: 'Gestão de Usuários',
          icon: 'people',
          description: 'Como gerenciar contas e permissões de usuários',
          steps: [
            {
              step: 1,
              title: 'Cadastro de Usuários',
              description: 'Processo de criação e ativação de contas',
              details: 'Bibliotecários podem criar contas diretamente ou aprovar registros pendentes.',
              tips: ['Verifique documentação antes de aprovar', 'Configure o tipo de usuário correto'],
              image: '/images/guide-user-management.png'
            },
            {
              step: 2,
              title: 'Gerenciamento de Permissões',
              description: 'Como definir e alterar tipos de usuário',
              details: 'Altere entre Estudante, Professor, Bibliotecário ou Administrador conforme necessário.',
              tips: ['Mudanças entram em vigor imediatamente', 'Registre motivos das alterações'],
              image: '/images/guide-permissions.png'
            }
          ]
        },
        {
          id: 2,
          title: 'Gestão do Acervo',
          icon: 'inventory_2',
          description: 'Adicionar, editar e organizar livros',
          steps: [
            {
              step: 1,
              title: 'Cadastro de Livros',
              description: 'Como adicionar novos livros ao catálogo',
              details: 'Preencha metadados completos: título, autor, ISBN, categoria, editora e número de exemplares.',
              tips: ['Use ISBN para preenchimento automático', 'Adicione capa sempre que possível'],
              image: '/images/guide-add-books.png'
            },
            {
              step: 2,
              title: 'Controle de Estoque',
              description: 'Gerenciar exemplares disponíveis',
              details: 'Monitore disponibilidade, livros emprestados e danificados.',
              tips: ['Atualize status regularmente', 'Configure alertas de estoque baixo'],
              image: '/images/guide-inventory.png'
            }
          ]
        },
        {
          id: 3,
          title: 'Gestão de Empréstimos',
          icon: 'assignment',
          description: 'Controlar empréstimos e devoluções',
          steps: [
            {
              step: 1,
              title: 'Processamento de Empréstimos',
              description: 'Como registrar empréstimos manuais',
              details: 'Para empréstimos presenciais, registre manualmente usando o código do usuário e ISBN.',
              tips: ['Confirme identidade do usuário', 'Verifique limites antes de emprestar'],
              image: '/images/guide-loan-process.png'
            },
            {
              step: 2,
              title: 'Devoluções e Renovações',
              description: 'Processar devoluções e aprovar renovações',
              details: 'Registre devoluções, verifique estado do livro e processe renovações pendentes.',
              tips: ['Inspecione livros na devolução', 'Aplique multas quando necessário'],
              image: '/images/guide-returns.png'
            }
          ]
        }
      ],
      faq: [
        {
          question: 'Como gerar relatórios?',
          answer: 'Acesse o menu "Relatórios" e selecione o tipo desejado: empréstimos, usuários ativos, ou estatísticas gerais.'
        },
        {
          question: 'Como configurar multas automáticas?',
          answer: 'Vá em "Configurações do Sistema" > "Multas" e defina valores e prazos para cálculo automático.'
        }
      ],
      resources: [
        { name: 'Manual Completo do Sistema', url: '/docs/manual-bibliotecario.pdf', icon: 'description' },
        { name: 'Políticas de Gestão', url: '/docs/politicas-gestao.pdf', icon: 'policy' },
        { name: 'Suporte Técnico', url: '#suporte-tecnico', icon: 'engineering' }
      ]
    }
  },
  {
    id: 4,
    icon: 'phone_android',
    title: 'Usando no Mobile',
    description: 'Como acessar e usar todos os recursos no seu celular',
    steps: 5,
    category: 'mobile',
    difficulty: 'Básico',
    estimatedTime: '8-12 min',
    lastUpdated: '2024-01-18',
    content: {
      overview: 'A biblioteca digital é totalmente responsiva e otimizada para dispositivos móveis. Aprenda a usar todas as funcionalidades no seu smartphone ou tablet.',
      sections: [
        {
          id: 1,
          title: 'Interface Mobile',
          icon: 'smartphone',
          description: 'Navegação otimizada para telas menores',
          steps: [
            {
              step: 1,
              title: 'Menu de Navegação',
              description: 'Como acessar o menu principal no mobile',
              details: 'Toque no ícone ☰ no canto superior esquerdo para abrir o menu lateral.',
              tips: ['Deslize da esquerda para abrir rapidamente', 'Toque fora do menu para fechar'],
              image: '/images/guide-mobile-menu.png'
            },
            {
              step: 2,
              title: 'Busca Móvel',
              description: 'Pesquisar livros de forma eficiente no mobile',
              details: 'Use o ícone de busca 🔍 no header ou deslize para baixo na lista de livros.',
              tips: ['Use palavras-chave curtas', 'Filtros estão no topo dos resultados'],
              image: '/images/guide-mobile-search.png'
            }
          ]
        },
        {
          id: 2,
          title: 'Empréstimos Mobile',
          icon: 'touch_app',
          description: 'Como emprestar e gerenciar livros no celular',
          steps: [
            {
              step: 1,
              title: 'Empréstimo com Um Toque',
              description: 'Processo simplificado para dispositivos móveis',
              details: 'Toque no livro desejado e selecione "Emprestar". Confirme o período com mais um toque.',
              tips: ['Ative notificações para lembrar devoluções', 'Use leitor de QR Code quando disponível'],
              image: '/images/guide-mobile-loan.png'
            },
            {
              step: 2,
              title: 'Leitor Digital Mobile',
              description: 'Como ler livros digitais no seu dispositivo',
              details: 'Toque em "Ler" nos livros digitais. Use gestos de toque para navegar pelas páginas.',
              tips: ['Ajuste brilho para leitura noturna', 'Use modo paisagem para textos técnicos'],
              image: '/images/guide-mobile-reader.png'
            }
          ]
        }
      ],
      faq: [
        {
          question: 'Posso usar offline?',
          answer: 'Algumas funcionalidades básicas funcionam offline, mas empréstimos requerem conexão.'
        },
        {
          question: 'Como ativar notificações?',
          answer: 'Vá em Configurações > Notificações e permita notificações do site no seu navegador.'
        }
      ],
      resources: [
        { name: 'Guia de Gestos Mobile', url: '/docs/gestos-mobile.pdf', icon: 'touch_app' },
        { name: 'Configurações Recomendadas', url: '#config-mobile', icon: 'settings' },
        { name: 'Troubleshooting Mobile', url: '#troubleshoot-mobile', icon: 'help' }
      ]
    }
  }
])

// Problemas comuns
const commonIssues = ref([
  {
    id: 1,
    icon: 'lock',
    title: 'Não consigo fazer login',
    description: 'Problemas de acesso à conta',
    severity: 'red',
    fullDescription: 'Se você está tendo dificuldades para acessar sua conta, isso pode ter várias causas.',
    solution: [
      'Verifique se o email e senha estão corretos',
      'Use a opção "Esqueci minha senha" se necessário',
      'Certifique-se de que sua conta foi ativada',
      'Limpe os cookies do navegador',
      'Tente acessar em modo anônimo/privado'
    ],
    prevention: [
      'Use um gerenciador de senhas',
      'Mantenha seus dados de login atualizados',
      'Confirme seu email após cadastro'
    ]
  },
  {
    id: 2,
    icon: 'wifi_off',
    title: 'Página não carrega',
    description: 'Problemas de conectividade',
    severity: 'orange',
    fullDescription: 'Se as páginas não estão carregando ou estão muito lentas, verifique os seguintes pontos.',
    solution: [
      'Verifique sua conexão com a internet',
      'Atualize a página (F5)',
      'Limpe o cache do navegador',
      'Desative extensões do navegador temporariamente',
      'Tente outro navegador ou dispositivo'
    ],
    prevention: [
      'Use uma conexão estável de internet',
      'Mantenha o navegador atualizado',
      'Evite muitas abas abertas simultaneamente'
    ]
  },
  {
    id: 3,
    icon: 'error',
    title: 'Erro ao emprestar livro',
    description: 'Falha no processo de empréstimo',
    severity: 'red',
    fullDescription: 'Se você recebe erro ao tentar emprestar um livro, pode ser devido a limitações da conta.',
    solution: [
      'Verifique se você não atingiu o limite de empréstimos',
      'Confirme se não há multas pendentes',
      'Certifique-se de que o livro está disponível',
      'Tente novamente em alguns minutos',
      'Entre em contato com a biblioteca se persistir'
    ],
    prevention: [
      'Mantenha suas devoluções em dia',
      'Quite multas pendentes',
      'Verifique disponibilidade antes de tentar emprestar'
    ]
  }
])

// Opções de contato
const contactOptions = ref([
  {
    id: 1,
    icon: 'email',
    color: 'blue',
    title: 'E-mail',
    description: 'Envie sua dúvida por email',
    detail: 'suporte@biblioteca.com',
    availability: 'Resposta em até 24h'
  },
  {
    id: 2,
    icon: 'phone',
    color: 'green',
    title: 'Telefone',
    description: 'Fale conosco diretamente',
    detail: '(11) 1234-5678',
    availability: 'Seg-Sex 8h às 18h'
  },
  {
    id: 3,
    icon: 'chat',
    color: 'orange',
    title: 'Chat Online',
    description: 'Suporte instantâneo',
    detail: 'Chat ao vivo',
    availability: 'Seg-Sex 9h às 17h'
  },
  {
    id: 4,
    icon: 'location_on',
    color: 'purple',
    title: 'Presencial',
    description: 'Visite nossa biblioteca',
    detail: 'Rua das Bibliotecas, 123',
    availability: 'Seg-Sex 8h às 20h'
  }
])

// Opções de assunto para o formulário
const subjectOptions = ref([
  'Problemas técnicos',
  'Dúvidas sobre empréstimos',
  'Questões de conta',
  'Sugestões',
  'Reclamações',
  'Outros'
])

// Computed properties
const filteredFAQs = computed(() => {
  let filtered = faqs.value

  if (selectedFaqCategory.value !== 'all') {
    filtered = filtered.filter(faq => faq.category === selectedFaqCategory.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(faq =>
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query)
    )
  }

  return filtered
})

// Métodos
function handleQuickAction(action) {
  switch(action.action) {
    case 'account':
      router.push('/auth/register')
      break
    case 'search':
      router.push('/books')
      break
    case 'loans':
      router.push('/my-loans')
      break
    case 'fines':
      router.push('/my-fines')
      break
  }
}

function searchHelp() {
  searchLoading.value = true
  // Simular busca
  setTimeout(() => {
    searchLoading.value = false
    if (searchQuery.value) {
      // Scroll para resultados
      const faqSection = document.querySelector('.faq-panel')
      if (faqSection) {
        faqSection.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, 500)
}

function startVoiceSearch() {
  if ('webkitSpeechRecognition' in window) {
    const recognition = new window.webkitSpeechRecognition()
    recognition.lang = 'pt-BR'
    recognition.onresult = (event) => {
      searchQuery.value = event.results[0][0].transcript
      searchHelp()
    }
    recognition.start()
  } else {
    $q.notify({
      type: 'warning',
      message: 'Busca por voz não suportada neste navegador',
      position: 'top'
    })
  }
}

function scrollToContact() {
  activeTab.value = 'contact'
  setTimeout(() => {
    const contactSection = document.querySelector('.contact-panel')
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' })
    }
  }, 100)
}

function rateFAQ(faqId, isHelpful) {
  const faq = faqs.value.find(f => f.id === faqId)
  if (faq) {
    faq.userRating = isHelpful
    $q.notify({
      type: 'positive',
      message: 'Obrigado pelo seu feedback!',
      position: 'top'
    })
  }
}

function playTutorial(tutorial) {
  selectedTutorial.value = tutorial
  showTutorialDialog.value = true
}

function openGuide(guide) {
  selectedGuide.value = guide
  selectedGuideSection.value = guide.content.sections[0]
  showGuideDialog.value = true

  // Registrar que o usuário visualizou este guia
  if (!guideProgress.value[guide.id]) {
    guideProgress.value[guide.id] = {
      started: new Date(),
      sectionsCompleted: [],
      lastSection: 0
    }
  }
}

function navigateToGuideSection(section) {
  selectedGuideSection.value = section

  // Marcar seção anterior como completa
  if (selectedGuide.value && guideProgress.value[selectedGuide.value.id]) {
    const currentIndex = selectedGuide.value.content.sections.findIndex(s => s.id === section.id)
    if (currentIndex > 0) {
      const prevSection = selectedGuide.value.content.sections[currentIndex - 1]
      if (!guideProgress.value[selectedGuide.value.id].sectionsCompleted.includes(prevSection.id)) {
        guideProgress.value[selectedGuide.value.id].sectionsCompleted.push(prevSection.id)
      }
    }
    guideProgress.value[selectedGuide.value.id].lastSection = currentIndex
  }
}

function markGuideAsCompleted() {
  if (selectedGuide.value && guideProgress.value[selectedGuide.value.id]) {
    guideProgress.value[selectedGuide.value.id].completed = new Date()
    $q.notify({
      type: 'positive',
      message: `Parabéns! Você completou o guia "${selectedGuide.value.title}"`,
      position: 'top',
      timeout: 4000
    })
  }
}

function getGuideProgress(guideId) {
  const progress = guideProgress.value[guideId]
  if (!progress) return 0

  const guide = guides.value.find(g => g.id === guideId)
  if (!guide) return 0

  const totalSections = guide.content.sections.length
  const completedSections = progress.sectionsCompleted.length

  return Math.round((completedSections / totalSections) * 100)
}

function isSectionCompleted(guideId, sectionId) {
  const progress = guideProgress.value[guideId]
  return progress ? progress.sectionsCompleted.includes(sectionId) : false
}

function downloadGuideResource(resource) {
  if (resource.url.startsWith('#')) {
    // Link interno - navegar para seção
    $q.notify({
      type: 'info',
      message: `Navegando para: ${resource.name}`,
      position: 'top'
    })
  } else if (resource.url.startsWith('/')) {
    // Download de arquivo
    window.open(resource.url, '_blank')
  } else {
    // Link externo
    window.open(resource.url, '_blank')
  }
}

function startDiagnostic() {
  $q.notify({
    type: 'info',
    message: 'Assistente de diagnóstico em desenvolvimento',
    position: 'top'
  })
}

function showIssueSolution(issue) {
  selectedIssue.value = issue
  showSolutionDialog.value = true
}

function handleContact(contact) {
  switch(contact.id) {
    case 1: // Email
      window.location.href = `mailto:${contact.detail}`
      break
    case 2: // Telefone
      window.location.href = `tel:${contact.detail.replace(/\D/g, '')}`
      break
    case 3: // Chat
      $q.notify({
        type: 'info',
        message: 'Chat online em desenvolvimento',
        position: 'top'
      })
      break
    case 4: // Presencial
      $q.notify({
        type: 'info',
        message: 'Endereço copiado para área de transferência',
        position: 'top'
      })
      break
  }
}

function submitContactForm() {
  submittingForm.value = true

  // Simular envio
  setTimeout(() => {
    submittingForm.value = false
    $q.notify({
      type: 'positive',
      message: 'Mensagem enviada com sucesso! Responderemos em breve.',
      position: 'top'
    })

    // Limpar formulário
    contactForm.value = {
      name: '',
      email: '',
      subject: '',
      message: ''
    }
  }, 2000)
}

// Lifecycle
onMounted(() => {
  // Verificar se há parâmetro de busca na URL
  const urlParams = new URLSearchParams(window.location.search)
  const search = urlParams.get('search')
  if (search) {
    searchQuery.value = search
    searchHelp()
  }
})
</script>

<style lang="scss" scoped>
// Premium variables
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);

// Dark mode variables
$dark-bg: #121212;
$dark-surface: #1e1e1e;
$dark-surface-variant: #2d2d30;
$dark-border: rgba(255, 255, 255, 0.12);

// Main container
.help-page-premium {
  background:
    radial-gradient(ellipse at top left, rgba(102, 126, 234, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(118, 75, 162, 0.1) 0%, transparent 50%),
    linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: 100vh;
  padding: 20px;
  position: relative;

  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(102,126,234,0.05)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
    pointer-events: none;
    z-index: 0;
  }

  body.body--dark & {
    background: linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%);
  }
}

.help-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

// Header Section Premium
.page-header-premium {
  position: relative;
  margin-bottom: 32px;
  overflow: hidden;
  border-radius: 24px;

  .header-background {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: $primary-gradient;
    opacity: 0.95;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.2) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.15) 0%, transparent 50%);
    }
  }

  .header-content {
    position: relative;
    z-index: 2;
    padding: 40px;
    color: white;

    .title-section {
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 16px;

      .icon-container {
        position: relative;

        .main-icon {
          font-size: 3.5rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
        }

        .icon-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 80px;
          height: 80px;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          animation: iconGlow 3s ease-in-out infinite;
        }
      }

      .text-content {
        flex: 1;

        .main-title {
          font-size: 2.5rem;
          font-weight: 800;
          margin: 0 0 8px 0;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);

          .title-accent {
            font-size: 0.7em;
            background: rgba(255, 255, 255, 0.2);
            padding: 4px 12px;
            border-radius: 20px;
            margin-left: 12px;
            font-weight: 600;
          }
        }

        .subtitle {
          font-size: 1.1rem;
          opacity: 0.9;
          margin: 0 0 16px 0;
          font-weight: 400;
        }

        .stats-preview {
          display: flex;
          align-items: center;
          gap: 16px;

          .stat-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            .stat-number {
              font-size: 1.8rem;
              font-weight: 700;
              margin-bottom: 4px;
            }

            .stat-label {
              font-size: 0.85rem;
              opacity: 0.8;
            }
          }

          .stat-divider {
            width: 1px;
            height: 40px;
            background: rgba(255, 255, 255, 0.3);
          }
        }
      }
    }

    .header-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      align-items: center;

      .header-btn {
        border-radius: 12px;
        font-weight: 500;
        text-transform: none;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
          background: rgba(255, 255, 255, 0.15);
        }
      }
    }
  }
}

// Search Section Premium
.search-section-premium {
  margin-bottom: 30px;

  .search-card-premium {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;

    .search-card-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
    }

    .search-content {
      position: relative;
      z-index: 2;
      padding: 30px;

      .search-header {
        margin-bottom: 25px;

        .search-title {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 600;
          color: #1a202c;
          display: flex;
          align-items: center;

          body.body--dark & {
            color: white;
          }
        }
      }

      .main-search-row {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 20px;
        align-items: end;
        margin-bottom: 20px;

        @media (max-width: 768px) {
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .search-input-container {
          .main-search-input {
            .q-field__control {
              border-radius: 12px;
              border: 2px solid #e2e8f0;
              background: white;
              transition: all 0.3s ease;

              &:hover {
                border-color: #cbd5e0;
              }

              &.q-field--focused {
                border-color: #667eea;
                box-shadow: 0 0 0 3px rgba(103, 126, 234, 0.1);
              }

              body.body--dark & {
                background: $dark-surface-variant;
                border-color: $dark-border;
              }
            }

            .search-input-icon {
              color: #667eea;
            }

            .voice-search-btn {
              color: #667eea;
            }
          }
        }

        .quick-actions {
          .search-btn-premium {
            border-radius: 12px;
            font-weight: 500;
            text-transform: none;
            padding: 12px 30px;
          }
        }
      }

      .quick-access {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;

        .quick-action-btn {
          border-radius: 20px;
          text-transform: none;
          font-size: 0.9rem;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(103, 126, 234, 0.3);
          }
        }
      }
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

// Tabs Section Premium
.tabs-section-premium {
  margin-bottom: 30px;

  .tabs-premium {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    .q-tab {
      font-weight: 500;
      text-transform: none;
      border-radius: 12px;
      margin: 4px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(103, 126, 234, 0.1);
      }
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

// Content Section Premium
.content-section-premium {
  .tab-panels-premium {
    .section-header {
      text-align: center;
      margin-bottom: 40px;

      .section-title {
        font-size: 2rem;
        font-weight: 700;
        color: #1a202c;
        margin: 0 0 12px 0;

        body.body--dark & {
          color: white;
        }
      }

      .section-subtitle {
        font-size: 1.1rem;
        color: #64748b;
        margin: 0;

        body.body--dark & {
          color: #cbd5e0;
        }
      }
    }

    // FAQ Panel
    .faq-panel {
      .faq-categories {
        margin-bottom: 30px;
        text-align: center;

        .category-filters {
          display: inline-flex;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

          .category-btn {
            border-radius: 0;
            font-weight: 500;
            text-transform: none;
          }
        }
      }

      .faq-list {
        .faq-item {
          margin-bottom: 16px;
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          .faq-header {
            display: flex;
            align-items: center;
            gap: 15px;
            width: 100%;
            padding: 20px;

            .faq-icon {
              color: #667eea;
              font-size: 1.5rem;
            }

            .faq-question {
              flex: 1;
              font-size: 1.1rem;
              font-weight: 600;
              color: #1a202c;

              body.body--dark & {
                color: white;
              }
            }
          }

          .faq-answer-card {
            margin: 0 20px 20px;
            border-radius: 12px;
            background: #f8fafc;

            .faq-answer {
              color: #4a5568;
              line-height: 1.6;

              p, ol, ul {
                margin-bottom: 12px;
              }

              strong {
                color: #1a202c;
              }

              body.body--dark & {
                color: #e2e8f0;

                strong {
                  color: white;
                }
              }
            }

            .related-links {
              margin-top: 20px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;

              .related-title {
                font-weight: 600;
                margin-bottom: 10px;
                color: #374151;

                body.body--dark & {
                  color: white;
                }
              }

              .related-chip {
                margin: 4px 8px 4px 0;
              }
            }

            .faq-actions {
              margin-top: 20px;
              display: flex;
              gap: 10px;
            }

            body.body--dark & {
              background: $dark-surface-variant;
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }

    // Tutorials Panel
    .tutorials-panel {
      .tutorials-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
        gap: 24px;

        .tutorial-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          &:hover {
            transform: translateY(-8px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

            .play-overlay {
              opacity: 1;
            }
          }

          .tutorial-thumbnail {
            position: relative;

            .thumbnail-img {
              .thumbnail-error {
                background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                color: #64748b;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;

                body.body--dark & {
                  background: linear-gradient(135deg, $dark-surface 0%, $dark-surface-variant 100%);
                  color: #cbd5e0;
                }
              }
            }

            .play-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.6);
              display: flex;
              align-items: center;
              justify-content: center;
              opacity: 0;
              transition: opacity 0.3s ease;

              .play-btn {
                transform: scale(1);
                transition: transform 0.3s ease;

                &:hover {
                  transform: scale(1.1);
                }
              }
            }

            .duration-badge {
              position: absolute;
              bottom: 10px;
              right: 10px;
              background: rgba(0, 0, 0, 0.8);
              color: white;
              padding: 4px 8px;
              border-radius: 6px;
              font-size: 0.8rem;
              font-weight: 500;
            }
          }

          .tutorial-info {
            padding: 20px;

            .tutorial-title {
              font-size: 1.2rem;
              font-weight: 600;
              color: #1a202c;
              margin: 0 0 8px 0;

              body.body--dark & {
                color: white;
              }
            }

            .tutorial-description {
              color: #64748b;
              margin: 0 0 15px 0;
              line-height: 1.5;

              body.body--dark & {
                color: #cbd5e0;
              }
            }

            .tutorial-meta {
              display: flex;
              justify-content: space-between;
              align-items: center;

              .views {
                font-size: 0.9rem;
                color: #94a3b8;

                body.body--dark & {
                  color: #9ca3af;
                }
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }

    // Guides Panel
    .guides-panel {
      .guides-list {
        display: flex;
        flex-direction: column;
        gap: 16px;

        .guide-card {
          background: white;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          &:hover {
            transform: translateX(8px);
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);

            .arrow-icon {
              transform: translateX(5px);
            }
          }

          .guide-content {
            padding: 24px;

            .guide-header {
              display: flex;
              align-items: center;
              gap: 20px;

              .guide-icon {
                font-size: 2.5rem;
                color: #667eea;
                background: rgba(103, 126, 234, 0.1);
                padding: 12px;
                border-radius: 12px;
              }

              .guide-info {
                flex: 1;

                .guide-title {
                  font-size: 1.3rem;
                  font-weight: 600;
                  color: #1a202c;
                  margin: 0 0 8px 0;

                  body.body--dark & {
                    color: white;
                  }
                }

                .guide-description {
                  color: #64748b;
                  margin: 0;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }

              .guide-meta {
                display: flex;
                align-items: center;
                gap: 15px;

                .arrow-icon {
                  color: #94a3b8;
                  transition: transform 0.3s ease;
                }
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }

    // Troubleshooting Panel
    .troubleshooting-panel {
      .troubleshooting-wizard {
        margin-bottom: 40px;

        .wizard-card {
          background: $primary-gradient;
          color: white;
          border-radius: 20px;
          text-align: center;

          .wizard-title {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0 0 12px 0;
          }

          .wizard-description {
            margin: 0 0 20px 0;
            opacity: 0.9;
          }

          .wizard-btn {
            background: rgba(255, 255, 255, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            font-weight: 500;
            text-transform: none;
            border-radius: 12px;

            &:hover {
              background: rgba(255, 255, 255, 0.3);
            }
          }
        }
      }

      .common-issues {
        .issues-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a202c;
          margin: 0 0 24px 0;

          body.body--dark & {
            color: white;
          }
        }

        .issues-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;

          .issue-card {
            background: white;
            border-radius: 16px;
            cursor: pointer;
            transition: all 0.3s ease;
            animation: slideInUp 0.6s ease-out;
            animation-delay: var(--delay, 0ms);
            animation-fill-mode: both;

            &:hover {
              transform: translateY(-4px);
              box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);

              .solution-btn {
                background: #667eea;
                color: white;
              }
            }

            .issue-content {
              padding: 20px;
              display: flex;
              align-items: center;
              gap: 15px;

              .issue-icon {
                font-size: 2rem;
              }

              .issue-info {
                flex: 1;

                .issue-title {
                  font-size: 1.1rem;
                  font-weight: 600;
                  color: #1a202c;
                  margin: 0 0 6px 0;

                  body.body--dark & {
                    color: white;
                  }
                }

                .issue-description {
                  color: #64748b;
                  margin: 0;
                  font-size: 0.9rem;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }

              .solution-btn {
                transition: all 0.3s ease;
              }
            }

            body.body--dark & {
              background: $dark-surface;
            }
          }
        }
      }
    }

    // Contact Panel
    .contact-panel {
      .contact-options {
        margin-bottom: 40px;

        .contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;

          .contact-card {
            background: white;
            border-radius: 16px;
            cursor: pointer;
            transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
            animation: slideInUp 0.6s ease-out;
            animation-delay: var(--delay, 0ms);
            animation-fill-mode: both;

            &:hover {
              transform: translateY(-8px);
              box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

              .contact-icon {
                transform: scale(1.1);
              }
            }

            .contact-content {
              padding: 30px;
              text-align: center;

              .contact-icon {
                font-size: 3rem;
                margin-bottom: 20px;
                transition: transform 0.3s ease;
              }

              .contact-title {
                font-size: 1.3rem;
                font-weight: 600;
                color: #1a202c;
                margin: 0 0 12px 0;

                body.body--dark & {
                  color: white;
                }
              }

              .contact-description {
                color: #64748b;
                margin: 0 0 20px 0;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .contact-info {
                .contact-detail {
                  display: block;
                  font-weight: 600;
                  color: #1a202c;
                  margin-bottom: 4px;

                  body.body--dark & {
                    color: white;
                  }
                }

                .contact-time {
                  font-size: 0.9rem;
                  color: #94a3b8;

                  body.body--dark & {
                    color: #9ca3af;
                  }
                }
              }
            }

            body.body--dark & {
              background: $dark-surface;
            }
          }
        }
      }

      .contact-form-section {
        .contact-form-card {
          background: white;
          border-radius: 20px;

          .form-title {
            font-size: 1.5rem;
            font-weight: 600;
            color: #1a202c;
            margin: 0 0 24px 0;

            body.body--dark & {
              color: white;
            }
          }

          .contact-form {
            .form-row {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              margin-bottom: 16px;

              @media (max-width: 768px) {
                grid-template-columns: 1fr;
              }
            }

            .form-input {
              margin-bottom: 16px;

              .q-field__control {
                border-radius: 12px;

                body.body--dark & {
                  background: $dark-surface-variant;
                  border-color: $dark-border;
                }
              }
            }

            .form-actions {
              text-align: center;
              margin-top: 24px;

              .submit-btn {
                border-radius: 12px;
                font-weight: 500;
                text-transform: none;
                padding: 12px 40px;
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }
  }
}

// Dialogs
.tutorial-dialog {
  .tutorial-dialog-card {
    max-width: 800px;
    border-radius: 20px;

    .dialog-header {
      background: $primary-gradient;
      color: white;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      h4 {
        margin: 0;
        font-weight: 600;
      }
    }

    .dialog-content {
      padding: 0;

      .video-container {
        position: relative;
        padding-bottom: 56.25%;
        height: 0;
        overflow: hidden;

        iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}

.solution-dialog {
  .solution-dialog-card {
    max-width: 600px;
    border-radius: 20px;

    .dialog-header {
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .solution-header {
        display: flex;
        align-items: center;
        gap: 15px;

        h4 {
          margin: 0;
          font-weight: 600;
          color: #1a202c;

          body.body--dark & {
            color: white;
          }
        }
      }
    }

    .dialog-content {
      padding: 20px;

      .solution-content {
        .issue-problem {
          color: #64748b;
          margin-bottom: 20px;

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .solution-steps {
          margin-bottom: 24px;

          h5 {
            color: #1a202c;
            margin: 0 0 12px 0;
            font-weight: 600;

            body.body--dark & {
              color: white;
            }
          }

          .steps-list {
            padding-left: 20px;

            li {
              margin-bottom: 8px;
              color: #4a5568;

              body.body--dark & {
                color: #e2e8f0;
              }
            }
          }
        }

        .prevention-tips {
          h5 {
            color: #1a202c;
            margin: 0 0 12px 0;
            font-weight: 600;

            body.body--dark & {
              color: white;
            }
          }

          .tips-list {
            padding-left: 20px;

            li {
              margin-bottom: 8px;
              color: #4a5568;

              body.body--dark & {
                color: #e2e8f0;
              }
            }
          }
        }
      }
    }
  }
}

// Animations
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes iconGlow {
  0%, 100% {
    opacity: 0.3;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.1;
    transform: translate(-50%, -50%) scale(1.1);
  }
}

// Responsive Design
@media (max-width: 1024px) {
  .help-container-premium {
    padding: 15px;
  }

  .page-header-premium .header-content {
    padding: 30px 20px;

    .title-section {
      flex-direction: column;
      text-align: center;
      gap: 15px;
    }

    .main-title {
      font-size: 2rem;
    }
  }

  .tutorials-grid {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }

  .contact-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
}

@media (max-width: 768px) {
  .page-header-premium .header-content {
    .title-section .stats-preview {
      flex-direction: column;
      gap: 12px;

      .stat-divider {
        display: none;
      }
    }

    .header-actions {
      justify-content: center;
      margin-top: 20px;
    }
  }

  .tabs-premium {
    .q-tabs__content {
      flex-wrap: wrap;
    }
  }

  .tutorials-grid {
    grid-template-columns: 1fr;
  }

  .issues-grid {
    grid-template-columns: 1fr;
  }

  .contact-grid {
    grid-template-columns: 1fr;
  }

  .faq-categories .category-filters {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .search-section-premium .search-content .main-search-row {
    .quick-actions {
      text-align: center;

      .search-btn-premium {
        width: 100%;
      }
    }
  }

  .quick-access {
    justify-content: center;
  }

  .guide-card .guide-content .guide-header {
    flex-direction: column;
    text-align: center;
    gap: 15px;

    .guide-meta {
      order: -1;
    }
  }
}

// Guide Dialog Styles
.guide-dialog {
  .guide-dialog-card {
    height: 100vh;
    border-radius: 0;

    .guide-dialog-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 30px;

      .guide-header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .guide-title-section {
          display: flex;
          align-items: center;
          gap: 20px;

          .guide-main-icon {
            font-size: 3rem;
            opacity: 0.9;
          }

          .guide-title-text {
            h3 {
              margin: 0 0 8px 0;
              font-size: 1.8rem;
              font-weight: 700;
            }

            .guide-description {
              margin: 0 0 15px 0;
              opacity: 0.9;
              font-size: 1rem;
            }

            .guide-meta {
              display: flex;
              gap: 10px;
              flex-wrap: wrap;
            }
          }
        }

        .guide-header-actions {
          text-align: right;

          .progress-bar {
            width: 200px;
            margin-bottom: 8px;
          }

          .progress-text {
            font-size: 0.9rem;
            opacity: 0.9;
            margin-bottom: 10px;
          }

          .close-btn {
            color: white;
            background: rgba(255, 255, 255, 0.1);
          }
        }
      }
    }

    .guide-dialog-content {
      padding: 0;
      height: calc(100vh - 150px);

      .guide-layout {
        display: grid;
        grid-template-columns: 300px 1fr;
        height: 100%;

        .guide-sidebar {
          background: #f8f9fa;
          border-right: 1px solid #e9ecef;
          height: 100%;
          overflow-y: auto;

          body.body--dark & {
            background: #2a2a2a;
            border-right-color: #444;
          }

          .sidebar-header {
            padding: 20px;
            border-bottom: 1px solid #e9ecef;

            body.body--dark & {
              border-bottom-color: #444;
            }

            h4 {
              margin: 0;
              font-weight: 600;
              color: #1a202c;

              body.body--dark & {
                color: white;
              }
            }
          }

          .sections-list {
            .section-item {
              border-radius: 0;
              border-bottom: 1px solid #e9ecef;

              body.body--dark & {
                border-bottom-color: #444;
              }

              &.active-section {
                background: linear-gradient(135deg, rgba(103, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                border-left: 4px solid #667eea;
              }

              &.completed-section {
                background: rgba(76, 175, 80, 0.05);
              }

              .section-title {
                font-weight: 600;
                color: #1a202c;

                body.body--dark & {
                  color: white;
                }
              }

              .section-description {
                color: #64748b;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }
            }
          }
        }

        .guide-main-content {
          padding: 30px;
          overflow-y: auto;
          height: 100%;

          .section-content {
            max-width: 800px;

            .section-header-detailed {
              display: flex;
              align-items: center;
              gap: 20px;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #e9ecef;

              body.body--dark & {
                border-bottom-color: #444;
              }

              .section-icon-container {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 16px;
                padding: 15px;
                display: flex;
                align-items: center;
                justify-content: center;

                .section-icon {
                  font-size: 2rem;
                  color: white;
                }
              }

              .section-info {
                h2 {
                  margin: 0 0 8px 0;
                  font-size: 1.6rem;
                  font-weight: 700;
                  color: #1a202c;

                  body.body--dark & {
                    color: white;
                  }
                }

                .section-desc {
                  margin: 0;
                  color: #64748b;
                  font-size: 1rem;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }
            }

            .section-steps {
              .step-item {
                display: flex;
                gap: 20px;
                margin-bottom: 30px;
                padding: 25px;
                background: white;
                border-radius: 16px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

                body.body--dark & {
                  background: #2a2a2a;
                }

                .step-number {
                  flex-shrink: 0;
                  width: 40px;
                  height: 40px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-weight: 700;
                  font-size: 1.1rem;
                }

                .step-content {
                  flex: 1;

                  .step-title {
                    margin: 0 0 8px 0;
                    font-size: 1.2rem;
                    font-weight: 600;
                    color: #1a202c;

                    body.body--dark & {
                      color: white;
                    }
                  }

                  .step-description {
                    margin: 0 0 12px 0;
                    color: #64748b;
                    font-weight: 500;

                    body.body--dark & {
                      color: #cbd5e0;
                    }
                  }

                  .step-details {
                    margin-bottom: 15px;

                    p {
                      margin: 0;
                      color: #4a5568;
                      line-height: 1.6;

                      body.body--dark & {
                        color: #e2e8f0;
                      }
                    }
                  }

                  .step-tips {
                    background: rgba(103, 126, 234, 0.05);
                    padding: 15px;
                    border-radius: 12px;
                    border-left: 4px solid #667eea;
                    margin-bottom: 15px;

                    body.body--dark & {
                      background: rgba(103, 126, 234, 0.1);
                    }

                    h5 {
                      margin: 0 0 10px 0;
                      color: #667eea;
                      font-size: 0.9rem;
                      font-weight: 600;
                    }

                    ul {
                      margin: 0;
                      padding-left: 20px;

                      li {
                        color: #4a5568;
                        margin-bottom: 6px;

                        body.body--dark & {
                          color: #e2e8f0;
                        }
                      }
                    }
                  }

                  .step-image {
                    margin-top: 15px;

                    .guide-image {
                      border-radius: 12px;
                      overflow: hidden;
                      max-height: 300px;
                    }

                    .image-placeholder {
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      justify-content: center;
                      height: 200px;
                      background: #f8f9fa;
                      border-radius: 12px;
                      color: #64748b;

                      body.body--dark & {
                        background: #1a1a1a;
                      }

                      p {
                        margin: 8px 0 0 0;
                        font-size: 0.9rem;
                      }
                    }
                  }
                }
              }
            }

            .section-navigation {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin: 40px 0 30px 0;
              padding: 20px 0;
              border-top: 1px solid #e9ecef;

              body.body--dark & {
                border-top-color: #444;
              }

              .nav-btn {
                font-weight: 500;
                text-transform: none;
                border-radius: 12px;
              }

              .complete-btn {
                font-weight: 600;
                text-transform: none;
                border-radius: 12px;
                padding: 12px 24px;
              }
            }
          }

          .section-faq {
            margin: 40px 0;
            padding: 25px;
            background: #f8f9fa;
            border-radius: 16px;

            body.body--dark & {
              background: #2a2a2a;
            }

            h4 {
              margin: 0 0 20px 0;
              color: #1a202c;
              font-weight: 600;

              body.body--dark & {
                color: white;
              }
            }

            .faq-list-mini {
              .faq-item-mini {
                background: white;
                border-radius: 12px;
                margin-bottom: 12px;

                body.body--dark & {
                  background: #1a1a1a;
                }

                .faq-answer-mini {
                  padding: 15px 20px;
                  color: #4a5568;

                  body.body--dark & {
                    color: #e2e8f0;
                  }
                }
              }
            }
          }

          .section-resources {
            margin: 40px 0;

            h4 {
              margin: 0 0 20px 0;
              color: #1a202c;
              font-weight: 600;

              body.body--dark & {
                color: white;
              }
            }

            .resources-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
              gap: 15px;

              .resource-card {
                transition: all 0.3s ease;
                border-radius: 12px;

                &:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
                }

                .resource-content {
                  display: flex;
                  align-items: center;
                  gap: 15px;
                  padding: 15px;

                  .resource-info {
                    flex: 1;

                    .resource-name {
                      font-weight: 600;
                      color: #1a202c;
                      margin-bottom: 4px;

                      body.body--dark & {
                        color: white;
                      }
                    }

                    .resource-type {
                      font-size: 0.8rem;
                      color: #64748b;

                      body.body--dark & {
                        color: #cbd5e0;
                      }
                    }
                  }

                  .resource-action {
                    color: #667eea;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

// Responsive para Guide Dialog
@media (max-width: 1024px) {
  .guide-dialog .guide-dialog-card .guide-dialog-content .guide-layout {
    grid-template-columns: 250px 1fr;
  }
}

@media (max-width: 768px) {
  .guide-dialog .guide-dialog-card {
    .guide-dialog-header .guide-header-content {
      flex-direction: column;
      gap: 20px;
      text-align: center;

      .guide-title-section {
        flex-direction: column;
        gap: 15px;
        text-align: center;

        .guide-main-icon {
          font-size: 2.5rem;
        }
      }

      .guide-header-actions .progress-bar {
        width: 150px;
      }
    }

    .guide-dialog-content .guide-layout {
      grid-template-columns: 1fr;

      .guide-sidebar {
        display: none;
      }
    }
  }
}

// Guide Dialog Styles
.guide-dialog {
  .guide-dialog-card {
    height: 100vh;
    border-radius: 0;

    .guide-dialog-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 30px;

      .guide-header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .guide-title-section {
          display: flex;
          align-items: center;
          gap: 20px;

          .guide-main-icon {
            font-size: 3rem;
            opacity: 0.9;
          }

          .guide-title-text {
            h3 {
              margin: 0 0 8px 0;
              font-size: 1.8rem;
              font-weight: 700;
            }

            .guide-description {
              margin: 0 0 15px 0;
              opacity: 0.9;
              font-size: 1rem;
            }

            .guide-meta {
              display: flex;
              gap: 10px;
              flex-wrap: wrap;
            }
          }
        }

        .guide-header-actions {
          text-align: right;

          .progress-bar {
            width: 200px;
            margin-bottom: 8px;
          }

          .progress-text {
            font-size: 0.9rem;
            opacity: 0.9;
            margin-bottom: 10px;
          }

          .close-btn {
            color: white;
            background: rgba(255, 255, 255, 0.1);
          }
        }
      }
    }

    .guide-dialog-content {
      padding: 0;
      height: calc(100vh - 150px);

      .guide-layout {
        display: grid;
        grid-template-columns: 300px 1fr;
        height: 100%;

        .guide-sidebar {
          background: #f8f9fa;
          border-right: 1px solid #e9ecef;
          height: 100%;
          overflow-y: auto;

          body.body--dark & {
            background: #2a2a2a;
            border-right-color: #444;
          }

          .sidebar-header {
            padding: 20px;
            border-bottom: 1px solid #e9ecef;

            body.body--dark & {
              border-bottom-color: #444;
            }

            h4 {
              margin: 0;
              font-weight: 600;
              color: #1a202c;

              body.body--dark & {
                color: white;
              }
            }
          }

          .sections-list {
            .section-item {
              border-radius: 0;
              border-bottom: 1px solid #e9ecef;

              body.body--dark & {
                border-bottom-color: #444;
              }

              &.active-section {
                background: linear-gradient(135deg, rgba(103, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                border-left: 4px solid #667eea;
              }

              &.completed-section {
                background: rgba(76, 175, 80, 0.05);
              }

              .section-title {
                font-weight: 600;
                color: #1a202c;

                body.body--dark & {
                  color: white;
                }
              }

              .section-description {
                color: #64748b;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }
            }
          }
        }

        .guide-main-content {
          padding: 30px;
          overflow-y: auto;
          height: 100%;

          .section-content {
            max-width: 800px;

            .section-header-detailed {
              display: flex;
              align-items: center;
              gap: 20px;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #e9ecef;

              body.body--dark & {
                border-bottom-color: #444;
              }

              .section-icon-container {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 16px;
                padding: 15px;
                display: flex;
                align-items: center;
                justify-content: center;

                .section-icon {
                  font-size: 2rem;
                  color: white;
                }
              }

              .section-info {
                h2 {
                  margin: 0 0 8px 0;
                  font-size: 1.6rem;
                  font-weight: 700;
                  color: #1a202c;

                  body.body--dark & {
                    color: white;
                  }
                }

                .section-desc {
                  margin: 0;
                  color: #64748b;
                  font-size: 1rem;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }
            }

            .section-steps {
              .step-item {
                display: flex;
                gap: 20px;
                margin-bottom: 30px;
                padding: 25px;
                background: white;
                border-radius: 16px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

                body.body--dark & {
                  background: #2a2a2a;
                }

                .step-number {
                  flex-shrink: 0;
                  width: 40px;
                  height: 40px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-weight: 700;
                  font-size: 1.1rem;
                }

                .step-content {
                  flex: 1;

                  .step-title {
                    margin: 0 0 8px 0;
                    font-size: 1.2rem;
                    font-weight: 600;
                    color: #1a202c;

                    body.body--dark & {
                      color: white;
                    }
                  }

                  .step-description {
                    margin: 0 0 12px 0;
                    color: #64748b;
                    font-weight: 500;

                    body.body--dark & {
                      color: #cbd5e0;
                    }
                  }

                  .step-details {
                    margin-bottom: 15px;

                    p {
                      margin: 0;
                      color: #4a5568;
                      line-height: 1.6;

                      body.body--dark & {
                        color: #e2e8f0;
                      }
                    }
                  }

                  .step-tips {
                    background: rgba(103, 126, 234, 0.05);
                    padding: 15px;
                    border-radius: 12px;
                    border-left: 4px solid #667eea;
                    margin-bottom: 15px;

                    body.body--dark & {
                      background: rgba(103, 126, 234, 0.1);
                    }

                    h5 {
                      margin: 0 0 10px 0;
                      color: #667eea;
                      font-size: 0.9rem;
                      font-weight: 600;
                    }

                    ul {
                      margin: 0;
                      padding-left: 20px;

                      li {
                        color: #4a5568;
                        margin-bottom: 6px;

                        body.body--dark & {
                          color: #e2e8f0;
                        }
                      }
                    }
                  }

                  .step-image {
                    margin-top: 15px;

                    .guide-image {
                      border-radius: 12px;
                      overflow: hidden;
                      max-height: 300px;
                    }

                    .image-placeholder {
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      justify-content: center;
                      height: 200px;
                      background: #f8f9fa;
                      border-radius: 12px;
                      color: #64748b;

                      body.body--dark & {
                        background: #1a1a1a;
                      }

                      p {
                        margin: 8px 0 0 0;
                        font-size: 0.9rem;
                      }
                    }
                  }
                }
              }
            }

            .section-navigation {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin: 40px 0 30px 0;
              padding: 20px 0;
              border-top: 1px solid #e9ecef;

              body.body--dark & {
                border-top-color: #444;
              }

              .nav-btn {
                font-weight: 500;
                text-transform: none;
                border-radius: 12px;
              }

              .complete-btn {
                font-weight: 600;
                text-transform: none;
                border-radius: 12px;
                padding: 12px 24px;
              }
            }
          }

          .section-faq {
            margin: 40px 0;
            padding: 25px;
            background: #f8f9fa;
            border-radius: 16px;

            body.body--dark & {
              background: #2a2a2a;
            }

            h4 {
              margin: 0 0 20px 0;
              color: #1a202c;
              font-weight: 600;

              body.body--dark & {
                color: white;
              }
            }

            .faq-list-mini {
              .faq-item-mini {
                background: white;
                border-radius: 12px;
                margin-bottom: 12px;

                body.body--dark & {
                  background: #1a1a1a;
                }

                .faq-answer-mini {
                  padding: 15px 20px;
                  color: #4a5568;

                  body.body--dark & {
                    color: #e2e8f0;
                  }
                }
              }
            }
          }

          .section-resources {
            margin: 40px 0;

            h4 {
              margin: 0 0 20px 0;
              color: #1a202c;
              font-weight: 600;

              body.body--dark & {
                color: white;
              }
            }

            .resources-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
              gap: 15px;

              .resource-card {
                transition: all 0.3s ease;
                border-radius: 12px;

                &:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
                }

                .resource-content {
                  display: flex;
                  align-items: center;
                  gap: 15px;
                  padding: 15px;

                  .resource-info {
                    flex: 1;

                    .resource-name {
                      font-weight: 600;
                      color: #1a202c;
                      margin-bottom: 4px;

                      body.body--dark & {
                        color: white;
                      }
                    }

                    .resource-type {
                      font-size: 0.8rem;
                      color: #64748b;

                      body.body--dark & {
                        color: #cbd5e0;
                      }
                    }
                  }

                  .resource-action {
                    color: #667eea;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

// Responsive para Guide Dialog
@media (max-width: 1024px) {
  .guide-dialog .guide-dialog-card .guide-dialog-content .guide-layout {
    grid-template-columns: 250px 1fr;
  }
}

@media (max-width: 768px) {
  .guide-dialog .guide-dialog-card {
    .guide-dialog-header .guide-header-content {
      flex-direction: column;
      gap: 20px;
      text-align: center;

      .guide-title-section {
        flex-direction: column;
        gap: 15px;
        text-align: center;

        .guide-main-icon {
          font-size: 2.5rem;
        }
      }

      .guide-header-actions .progress-bar {
        width: 150px;
      }
    }

    .guide-dialog-content .guide-layout {
      grid-template-columns: 1fr;

      .guide-sidebar {
        display: none;
      }
    }
  }
}
// Guide Dialog Styles
.guide-dialog {
  .guide-dialog-card {
    .guide-dialog-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .guide-layout {
      display: grid;
      grid-template-columns: 300px 1fr;
      height: 100%;
    }

    .guide-sidebar {
      background: #f8f9fa;
      border-right: 1px solid #e9ecef;

      body.body--dark & {
        background: #2a2a2a;
        border-right-color: #444;
      }
    }

    .step-item {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
      padding: 25px;
      background: white;
      border-radius: 16px;

      body.body--dark & {
        background: #2a2a2a;
      }
    }

    .step-number {
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
    }

    .guide-details {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 12px;
    }

    .guide-progress {
      margin-top: 15px;

      .progress-bar-mini {
        margin-bottom: 6px;
      }

      .progress-text-mini {
        font-size: 0.8rem;
        color: #667eea;
        font-weight: 500;
      }
    }
  }
}

@media (max-width: 768px) {
  .guide-dialog .guide-dialog-card .guide-dialog-content .guide-layout {
    grid-template-columns: 1fr;

    .guide-sidebar {
      display: none;
    }
  }
}
</style>
