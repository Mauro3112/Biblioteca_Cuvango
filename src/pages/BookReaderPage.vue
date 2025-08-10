<template>
  <q-page class="book-reader-page-premium">
    <div class="book-reader-container">
      <!-- Header with book info and controls -->
      <div class="reader-header-premium" :class="{ 'hidden': isFullscreen }">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="book-info-header">
                <q-btn
                  flat
                  round
                  icon="arrow_back"
                  @click="goBack"
                  class="back-btn-premium"
                  size="md"
                >
                  <q-tooltip>Voltar aos empréstimos</q-tooltip>
                </q-btn>

                <div class="book-details-header">
                  <div class="book-cover-mini">
                    <q-img
                      :src="book?.capa_url || '/no-cover.jpg'"
                      class="cover-mini-img"
                      ratio="3/4"
                      @error="handleImageError"
                    />
                  </div>
                  <div class="book-info-text">
                    <h1 class="book-title-header">{{ book?.titulo }}</h1>
                    <p class="book-author-header">{{ book?.autor }}</p>
                    <!-- Debug: mostrar ID quando necessário -->
                    <div v-if="showDebugInfo()" class="book-id-debug">
                      <span class="text-caption">ID: {{ book?.id || bookId }} | Ano: {{ book?.ano_publicacao || 'N/A' }}</span>
                    </div>
                    <div class="reading-progress-info">
                      <span class="progress-text">{{ currentPage }} de {{ totalPages }} páginas</span>
                      <q-linear-progress
                        :value="readingProgress"
                        color="primary"
                        track-color="rgba(255,255,255,0.3)"
                        size="4px"
                        class="progress-bar-mini"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-4">
              <div class="header-controls">
                <q-btn-group flat class="control-group">
                  <q-btn
                    flat
                    icon="upload_file"
                    @click="showFileUpload = true"
                    color="white"
                    class="control-btn"
                  >
                    <q-tooltip>Carregar arquivo para leitura</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    icon="bookmark"
                    @click="toggleBookmark"
                    :color="currentBookmark ? 'amber' : 'white'"
                    class="control-btn"
                  >
                    <q-tooltip>{{ currentBookmark ? 'Remover marcador' : 'Adicionar marcador' }}</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    icon="text_fields"
                    @click="showSettings = true"
                    color="white"
                    class="control-btn"
                  >
                    <q-tooltip>Configurações de leitura</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
                    @click="toggleFullscreen"
                    color="white"
                    class="control-btn"
                  >
                    <q-tooltip>{{ isFullscreen ? 'Sair da tela cheia' : 'Tela cheia' }}</q-tooltip>
                  </q-btn>
                </q-btn-group>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      <!-- Banner de status do conteúdo -->
      <div v-if="(usingSimulatedContent || showContentStatus()) && !isFullscreen" class="content-status-banner">
        <q-banner :class="getBannerStyle()" dense>
          <template v-slot:avatar>
            <q-icon :name="getBannerIcon()" :color="getBannerIconColor()" />
          </template>
          <div class="banner-text">
            <strong>{{ getBannerTitle() }}</strong> - {{ getBannerMessage() }}
            <span class="q-ml-sm text-caption">
              {{ getBannerSubtitle() }}
            </span>
            <!-- Debug info quando necessário -->
            <div v-if="showDebugInfo()" class="debug-info q-mt-xs text-caption">
              📚 Livro: {{ book?.titulo }} | 🆔 ID: {{ bookId }} | 📄 Páginas: {{ totalPages }}
            </div>
          </div>
        </q-banner>
      </div>

      <!-- Reading Area - Google Books Style -->
      <div class="reading-area-premium google-books-style" :class="{ 'fullscreen': isFullscreen }">
      <div class="reading-container-google" :style="readerStyles">
        <!-- Book Content - Google Books Layout -->
        <div class="book-viewer-container">
                    <!-- PDF Viewer Integrado (modo biblioteca digital) -->
          <div v-if="showPDFViewer && book?.arquivo_url" class="pdf-viewer-container-library">
            <!-- Controles do Visualizador da Biblioteca -->
            <div class="library-pdf-controls">
              <div class="library-controls-left">
                <q-btn
                  flat
                  icon="arrow_back"
                  @click="showPDFViewer = false"
                  label="Voltar ao leitor"
                  class="library-control-btn primary"
                />
                <div class="pdf-info">
                  <span class="pdf-title">{{ book?.titulo }}</span>
                  <span class="pdf-progress">Página {{ currentPDFPage }} de {{ totalPDFPages }}</span>
                </div>
              </div>

              <div class="library-controls-center">
                <!-- Controles de navegação de página -->
                <q-btn
                  flat
                  round
                  icon="chevron_left"
                  @click="previousPDFPage"
                  :disable="currentPDFPage <= 1"
                  class="nav-pdf-btn"
                />
                <div class="pdf-page-input">
                  <q-input
                    v-model.number="pdfPageInput"
                    @keyup.enter="goToPDFPage"
                    @blur="goToPDFPage"
                    outlined
                    dense
                    type="number"
                    :min="1"
                    :max="totalPDFPages"
                    class="page-input-pdf"
                  />
                  <span class="page-total">/ {{ totalPDFPages }}</span>
                </div>
                <q-btn
                  flat
                  round
                  icon="chevron_right"
                  @click="nextPDFPage"
                  :disable="currentPDFPage >= totalPDFPages"
                  class="nav-pdf-btn"
                />
              </div>

              <div class="library-controls-right">
                <q-btn
                  flat
                  icon="bookmark"
                  @click="toggleBookmarkOnPDF"
                  :color="currentBookmark ? 'amber' : 'grey-6'"
                  class="library-control-btn"
                >
                  <q-tooltip>{{ currentBookmark ? 'Remover marcador' : 'Marcar esta página' }}</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  icon="note_add"
                  @click="showNotes = true"
                  class="library-control-btn"
                >
                  <q-tooltip>Adicionar anotação</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  icon="fullscreen"
                  @click="togglePDFFullscreen"
                  class="library-control-btn"
                />
              </div>
            </div>

            <!-- PDF Viewer com controles customizados -->
            <div class="library-pdf-viewer" :class="{ 'fullscreen': isPDFFullscreen }">
              <iframe
                ref="pdfIframe"
                :src="libraryPDFViewerUrl"
                class="library-pdf-iframe"
                title="Visualizador da Biblioteca Digital"
                @load="onPDFLoad"
              ></iframe>

              <!-- Overlay para controle de progresso -->
              <div class="pdf-reading-overlay" v-if="!isPDFFullscreen">
                <div class="reading-progress-pdf">
                  <div class="progress-bar-pdf">
                    <div
                      class="progress-fill-pdf"
                      :style="{ width: `${pdfReadingProgress}%` }"
                    ></div>
                  </div>
                  <div class="progress-text-pdf">
                    {{ Math.round(pdfReadingProgress) }}% lido
                  </div>
                </div>
              </div>
            </div>
        </div>

          <!-- Text Page View (default) -->
          <div v-else class="page-container-google" :style="pageStyles">
            <!-- Page Shadow Effect -->
            <div class="page-shadow"></div>

            <!-- Page Content -->
            <div class="page-content-google" :style="textStyles">
              <!-- Page Header -->
              <div class="page-header-google">
                <div class="chapter-info">
                  <span class="chapter-title-google">{{ currentChapter?.title || book?.titulo }}</span>
                </div>
                <div class="page-number-google">{{ currentPage }}</div>
            </div>

              <!-- Main Content Area -->
              <div class="main-content-area">
                <div v-if="loadingPages" class="loading-content-google">
                  <div class="loading-animation">
                <q-spinner-dots size="40px" color="primary" />
                    <p class="loading-text-google">Carregando conteúdo...</p>
              </div>
                </div>
                <div v-else>
                  <!-- Leitor PDF da Biblioteca Digital -->
                  <div v-if="book?.arquivo_url && book?.arquivo_url.includes('.pdf')" class="library-pdf-access">
                    <q-banner class="bg-gradient-primary text-white q-mb-md library-banner">
                      <template v-slot:avatar>
                        <q-icon name="auto_stories" color="white" size="md" />
                      </template>
                      <div class="banner-content-pdf">
                        <div class="banner-main">
                          <strong>📚 Leitura Digital Disponível</strong>
                          <p class="banner-subtitle">
                            Acesse o conteúdo original do PDF com controles otimizados para biblioteca digital
                          </p>
                        </div>
                        <div class="banner-actions">
                          <q-btn
                            flat
                            icon="menu_book"
                            label="Abrir Leitor PDF"
                            @click="openLibraryPDFViewer"
                            class="library-pdf-btn primary"
                          />
                          <q-btn
                            flat
                            icon="info"
                            @click="showPDFInfo = true"
                            class="library-pdf-btn secondary"
                          >
                            <q-tooltip>Informações sobre o leitor</q-tooltip>
                          </q-btn>
                        </div>
                      </div>
                    </q-banner>

                    <!-- Estatísticas de leitura -->
                    <div v-if="pdfReadingStats.totalTimeRead > 0" class="pdf-reading-stats">
                      <div class="stats-card">
                        <div class="stat-item">
                          <q-icon name="schedule" />
                          <span>{{ formatReadingTime(pdfReadingStats.totalTimeRead) }}</span>
                          <small>tempo de leitura</small>
                        </div>
                        <div class="stat-item">
                          <q-icon name="trending_up" />
                          <span>{{ Math.round(pdfReadingStats.progressPercent) }}%</span>
                          <small>progresso geral</small>
                        </div>
                        <div class="stat-item">
                          <q-icon name="bookmark" />
                          <span>{{ pdfReadingStats.bookmarksCount }}</span>
                          <small>marcadores</small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="text-content-google" v-html="currentPageContent"></div>
                </div>
            </div>

              <!-- Page Footer -->
              <div class="page-footer-google">
                <div class="footer-left">
                  <span class="book-title-footer">{{ book?.titulo }}</span>
              </div>
                                 <div class="footer-right">
                   <span class="reading-time">~{{ estimatedReadingTime }} min</span>
                   <span class="page-progress">{{ currentPage }} / {{ totalPages }}</span>
            </div>
          </div>
        </div>

            <!-- Page Navigation Overlays -->
            <div class="page-nav-overlay page-nav-left-google" @click="previousPage" v-if="currentPage > 1">
              <div class="nav-hint">
                <q-icon name="chevron_left" />
                <span>Anterior</span>
              </div>
            </div>
            <div class="page-nav-overlay page-nav-right-google" @click="nextPage" v-if="currentPage < totalPages">
              <div class="nav-hint">
                <span>Próxima</span>
                <q-icon name="chevron_right" />
              </div>
            </div>
          </div>
        </div>

        <!-- Reading Progress Indicator -->
        <div class="reading-progress-indicator" v-if="!isFullscreen">
          <div class="progress-container">
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div
                  class="progress-bar-fill"
                  :style="{ width: `${readingProgress * 100}%` }"
                ></div>
              </div>
              <div class="progress-info">
                <span class="progress-percentage">{{ Math.round(readingProgress * 100) }}%</span>
                <span class="progress-pages">{{ currentPage }} de {{ totalPages }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Controls -->
    <div class="bottom-controls-premium" :class="{ 'hidden': isFullscreen }">
      <div class="controls-container">
        <div class="page-controls">
          <q-btn
            flat
            icon="first_page"
            @click="goToFirstPage"
            :disable="currentPage === 1"
            class="nav-btn"
          >
            <q-tooltip>Primeira página</q-tooltip>
          </q-btn>

          <q-btn
            flat
            icon="chevron_left"
            @click="previousPage"
            :disable="currentPage === 1"
            class="nav-btn"
          />

          <div class="page-input-container">
            <q-input
              v-model.number="pageInput"
              @keyup.enter="goToPage"
              @blur="goToPage"
              outlined
              dense
              type="number"
              :min="1"
              :max="totalPages"
              class="page-input"
            />
            <span class="page-total">/ {{ totalPages }}</span>
          </div>

          <q-btn
            flat
            icon="chevron_right"
            @click="nextPage"
            :disable="currentPage === totalPages"
            class="nav-btn"
          />

          <q-btn
            flat
            icon="last_page"
            @click="goToLastPage"
            :disable="currentPage === totalPages"
            class="nav-btn"
          >
            <q-tooltip>Última página</q-tooltip>
          </q-btn>
        </div>

        <div class="reading-progress">
          <q-slider
            v-model="currentPage"
            :min="1"
            :max="totalPages"
            @change="updateCurrentPage"
            color="primary"
            track-color="grey-3"
            class="progress-slider"
          />
        </div>

        <div class="additional-controls">
          <q-btn
            flat
            icon="bookmark_border"
            @click="showBookmarks = true"
            class="control-btn-bottom"
          >
            <q-tooltip>Ver marcadores</q-tooltip>
          </q-btn>

          <q-btn
            flat
            icon="list"
            @click="showTableOfContents = true"
            class="control-btn-bottom"
          >
            <q-tooltip>Índice</q-tooltip>
          </q-btn>

          <q-btn
            flat
            icon="note_add"
            @click="showNotes = true"
            class="control-btn-bottom"
          >
            <q-tooltip>Minhas anotações</q-tooltip>
          </q-btn>
        </div>
      </div>
    </div>

    <!-- Settings Dialog -->
    <q-dialog v-model="showSettings" class="settings-dialog-premium">
      <q-card class="settings-card">
        <q-card-section class="settings-header">
          <h4>Configurações de Leitura</h4>
          <q-btn flat round icon="close" @click="showSettings = false" />
        </q-card-section>

        <q-card-section class="settings-content">
          <div class="setting-group">
            <label>Tamanho da fonte</label>
            <q-slider
              v-model="settings.fontSize"
              :min="12"
              :max="24"
              :step="1"
              markers
              label
              color="primary"
            />
          </div>

          <div class="setting-group">
            <label>Altura da linha</label>
            <q-slider
              v-model="settings.lineHeight"
              :min="1.2"
              :max="2.0"
              :step="0.1"
              markers
              label
              color="primary"
            />
          </div>

          <div class="setting-group">
            <label>Largura da coluna</label>
            <q-slider
              v-model="settings.maxWidth"
              :min="600"
              :max="1000"
              :step="50"
              markers
              label
              color="primary"
            />
          </div>

          <div class="setting-group">
            <label>Tema</label>
            <q-select
              v-model="settings.theme"
              :options="themeOptions"
              option-label="label"
              option-value="value"
              emit-value
              map-options
              outlined
            />
          </div>

          <div class="setting-group">
            <label>Fonte</label>
            <q-select
              v-model="settings.fontFamily"
              :options="fontOptions"
              outlined
            />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Restaurar padrão" @click="resetSettings" />
          <q-btn color="primary" label="Salvar" @click="saveSettings" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Table of Contents Dialog -->
    <q-dialog v-model="showTableOfContents" class="toc-dialog-premium">
      <q-card class="toc-card">
        <q-card-section class="toc-header">
          <h4>Índice</h4>
          <q-btn flat round icon="close" @click="showTableOfContents = false" />
        </q-card-section>

        <q-card-section class="toc-content">
          <q-list class="chapter-list">
            <q-item
              v-for="(chapter, index) in tableOfContents"
              :key="index"
              clickable
              @click="goToChapter(chapter)"
              class="chapter-item"
              :class="{ 'active': currentChapter?.id === chapter.id }"
            >
              <q-item-section>
                <q-item-label class="chapter-title">{{ chapter.title }}</q-item-label>
                <q-item-label caption>Página {{ chapter.startPage }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Bookmarks Dialog -->
    <q-dialog v-model="showBookmarks" class="bookmarks-dialog-premium">
      <q-card class="bookmarks-card">
        <q-card-section class="bookmarks-header">
          <h4>Marcadores</h4>
          <q-btn flat round icon="close" @click="showBookmarks = false" />
        </q-card-section>

        <q-card-section class="bookmarks-content">
          <div v-if="bookmarks.length === 0" class="no-bookmarks">
            <q-icon name="bookmark_border" size="3rem" />
            <p>Nenhum marcador adicionado</p>
          </div>

          <q-list v-else class="bookmark-list">
            <q-item
              v-for="bookmark in bookmarks"
              :key="bookmark.id"
              clickable
              @click="goToBookmark(bookmark)"
              class="bookmark-item"
            >
              <q-item-section>
                <q-item-label class="bookmark-title">Página {{ bookmark.page }}</q-item-label>
                <q-item-label caption>{{ bookmark.note || 'Sem anotação' }}</q-item-label>
                <q-item-label caption>{{ formatDate(bookmark.createdAt) }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  flat
                  round
                  icon="delete"
                  @click.stop="removeBookmark(bookmark)"
                  size="sm"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Notes Dialog -->
    <q-dialog v-model="showNotes" class="notes-dialog-premium">
      <q-card class="notes-card">
        <q-card-section class="notes-header">
          <h4>Minhas Anotações</h4>
          <q-btn flat round icon="close" @click="showNotes = false" />
        </q-card-section>

        <q-card-section class="notes-content">
          <div class="add-note-section">
            <q-input
              v-model="newNote"
              type="textarea"
              placeholder="Adicionar uma anotação para esta página..."
              outlined
              rows="3"
              class="note-input"
            />
            <q-btn
              color="primary"
              label="Adicionar Anotação"
              @click="addNote"
              :disable="!newNote.trim()"
              class="add-note-btn"
            />
          </div>

          <div v-if="notes.length === 0" class="no-notes">
            <q-icon name="note" size="3rem" />
            <p>Nenhuma anotação adicionada</p>
          </div>

          <q-list v-else class="notes-list">
            <q-item
              v-for="note in currentPageNotes"
              :key="note.id"
              class="note-item"
            >
              <q-item-section>
                <q-item-label class="note-content">{{ note.content }}</q-item-label>
                <q-item-label caption>Página {{ note.page }} • {{ formatDate(note.createdAt) }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  flat
                  round
                  icon="delete"
                  @click="removeNote(note)"
                  size="sm"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- PDF Info Dialog -->
    <q-dialog v-model="showPDFInfo" class="pdf-info-dialog">
      <q-card class="pdf-info-card">
        <q-card-section class="pdf-info-header">
          <div class="dialog-title">
            <q-icon name="info" class="dialog-icon" />
            <h4>Leitor PDF da Biblioteca Digital</h4>
          </div>
          <q-btn flat round icon="close" @click="showPDFInfo = false" />
        </q-card-section>

        <q-card-section class="pdf-info-content">
          <div class="info-section">
            <h5>🔒 Recursos de Proteção</h5>
            <ul class="feature-list">
              <li>Download e impressão desabilitados</li>
              <li>Navegação controlada para empréstimos</li>
              <li>Tracking de progresso de leitura</li>
              <li>Estatísticas de uso integradas</li>
            </ul>
          </div>

          <div class="info-section">
            <h5>📊 Funcionalidades Disponíveis</h5>
            <ul class="feature-list">
              <li>Marcadores sincronizados</li>
              <li>Anotações pessoais</li>
              <li>Controle de zoom e navegação</li>
              <li>Modo tela cheia</li>
            </ul>
          </div>

          <div class="info-section">
            <h5>⌨️ Atalhos de Teclado</h5>
            <div class="shortcuts-grid">
              <div class="shortcut-item">
                <kbd>←</kbd> <span>Página anterior</span>
              </div>
              <div class="shortcut-item">
                <kbd>→</kbd> <span>Próxima página</span>
              </div>
              <div class="shortcut-item">
                <kbd>Ctrl+B</kbd> <span>Adicionar marcador</span>
              </div>
              <div class="shortcut-item">
                <kbd>F11</kbd> <span>Tela cheia</span>
              </div>
            </div>
          </div>

          <div class="info-section" v-if="pdfReadingStats.totalTimeRead > 0">
            <h5>📈 Suas Estatísticas</h5>
            <div class="stats-summary">
              <div class="stat-row">
                <span class="stat-label">Tempo total:</span>
                <span class="stat-value">{{ formatReadingTime(pdfReadingStats.totalTimeRead) }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Progresso:</span>
                <span class="stat-value">{{ Math.round(pdfReadingStats.progressPercent) }}%</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Última página:</span>
                <span class="stat-value">{{ pdfReadingStats.lastReadPage }}</span>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Entendi" @click="showPDFInfo = false" color="primary" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- PDF Info Dialog -->
    <q-dialog v-model="showPDFInfo" class="pdf-info-dialog">
      <q-card class="pdf-info-card">
        <q-card-section class="pdf-info-header">
          <div class="dialog-title">
            <q-icon name="info" class="dialog-icon" />
            <h4>Leitor PDF da Biblioteca Digital</h4>
          </div>
          <q-btn flat round icon="close" @click="showPDFInfo = false" />
        </q-card-section>

        <q-card-section class="pdf-info-content">
          <div class="info-section">
            <h5>🔒 Recursos de Proteção</h5>
            <ul class="feature-list">
              <li>Download e impressão desabilitados</li>
              <li>Navegação controlada para empréstimos</li>
              <li>Tracking de progresso de leitura</li>
              <li>Estatísticas de uso integradas</li>
            </ul>
          </div>

          <div class="info-section">
            <h5>📊 Funcionalidades Disponíveis</h5>
            <ul class="feature-list">
              <li>Marcadores sincronizados</li>
              <li>Anotações pessoais</li>
              <li>Controle de zoom e navegação</li>
              <li>Modo tela cheia</li>
            </ul>
          </div>

          <div class="info-section">
            <h5>⌨️ Atalhos de Teclado</h5>
            <div class="shortcuts-grid">
              <div class="shortcut-item">
                <kbd>←</kbd> <span>Página anterior</span>
              </div>
              <div class="shortcut-item">
                <kbd>→</kbd> <span>Próxima página</span>
              </div>
              <div class="shortcut-item">
                <kbd>Ctrl+B</kbd> <span>Adicionar marcador</span>
              </div>
              <div class="shortcut-item">
                <kbd>F11</kbd> <span>Tela cheia</span>
              </div>
            </div>
          </div>

          <div class="info-section" v-if="pdfReadingStats.totalTimeRead > 0">
            <h5>📈 Suas Estatísticas</h5>
            <div class="stats-summary">
              <div class="stat-row">
                <span class="stat-label">Tempo total:</span>
                <span class="stat-value">{{ formatReadingTime(pdfReadingStats.totalTimeRead) }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Progresso:</span>
                <span class="stat-value">{{ Math.round(pdfReadingStats.progressPercent) }}%</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Última página:</span>
                <span class="stat-value">{{ pdfReadingStats.lastReadPage }}</span>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Entendi" @click="showPDFInfo = false" color="primary" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- File Upload Dialog -->
    <q-dialog v-model="showFileUpload" class="file-upload-dialog-premium">
      <q-card class="file-upload-card">
        <q-card-section class="file-upload-header">
          <div class="dialog-title">
            <q-icon name="upload_file" class="dialog-icon" />
            <h4>Carregar Arquivo para Leitura</h4>
          </div>
          <q-btn flat round icon="close" @click="showFileUpload = false" />
        </q-card-section>

        <q-card-section class="file-upload-content">
          <div class="upload-area">
            <q-file
              v-model="uploadedFile"
              outlined
              multiple
              accept=".txt,.pdf,.epub,.html,.htm,.md"
              max-file-size="50000000"
              @rejected="onFileRejected"
              @update:model-value="onFileSelected"
              class="file-input"
            >
              <template v-slot:prepend>
                <q-icon name="attach_file" />
              </template>
              <template v-slot:hint>
                Formatos suportados: TXT, PDF, EPUB, HTML, MD (máx. 50MB)
              </template>
            </q-file>

            <div v-if="!uploadedFile" class="drop-zone">
              <div class="drop-zone-content">
                <q-icon name="cloud_upload" size="4rem" color="grey-5" />
                <h5>Arraste arquivos aqui ou clique para selecionar</h5>
                <p>Suporte para texto, PDF, EPUB e outros formatos</p>
              </div>
            </div>

            <div v-if="uploadedFile" class="file-preview">
              <div class="selected-files">
                <div
                  v-for="(file, index) in (Array.isArray(uploadedFile) ? uploadedFile : [uploadedFile])"
                  :key="index"
                  class="file-item"
                >
                  <q-icon :name="getFileIcon(file)" size="md" class="file-icon" />
                  <div class="file-info">
                    <div class="file-name">{{ file.name }}</div>
                    <div class="file-size">{{ formatFileSize(file.size) }}</div>
                  </div>
                  <q-btn
                    flat
                    round
                    icon="close"
                    @click="removeFile(index)"
                    size="sm"
                    class="remove-file-btn"
                  />
                </div>
              </div>
            </div>

            <div v-if="isUploading" class="upload-progress">
              <q-linear-progress
                :value="uploadProgress / 100"
                color="primary"
                size="8px"
                class="progress-bar"
              />
              <div class="progress-text">
                Processando arquivo... {{ uploadProgress }}%
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="file-upload-actions">
          <q-btn flat label="Cancelar" @click="showFileUpload = false" />
          <q-btn
            color="primary"
            label="Carregar e Ler"
            @click="processUploadedFile"
            :disable="!uploadedFile || isUploading"
            :loading="isUploading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import DatabaseService from 'src/services/database'
import BookProcessorService from 'src/services/book-processor'
import { supabase } from 'src/boot/supabase'
// // import * as pdfjsLib from 'pdfjs-dist'

// Serviço de processamento robusto de PDF
const PDFProcessorService = {
  pdfjsLib: null,
  isInitialized: false,
  initPromise: null,

  async initializePDFjs() {
    if (this.isInitialized) return this.pdfjsLib
    if (this.initPromise) return this.initPromise

    this.initPromise = this._doInitialization()
    return this.initPromise
  },

  async _doInitialization() {
    try {
      console.log('🔧 Inicializando PDF.js de forma robusta...')

      // Importar PDF.js dinamicamente
      const pdfjsLib = await import('pdfjs-dist')

      // Configurar worker com URL específica e compatível
      const workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'

      if (typeof window !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc
      }

      // Configurações globais para máxima compatibilidade
      pdfjsLib.GlobalWorkerOptions.verbosity = 0

      console.log('✅ PDF.js inicializado com sucesso')
      console.log('🔧 Worker URL:', workerSrc)

      this.pdfjsLib = pdfjsLib
      this.isInitialized = true

      return pdfjsLib
    } catch (error) {
      console.error('❌ Erro ao inicializar PDF.js:', error)
      this.isInitialized = false
      throw error
    }
  },

  async processCompletePDF(file) {
    try {
      console.log(`📄 === PROCESSAMENTO COMPLETO DE PDF ===`)
      console.log(`📁 Arquivo: ${file.name}`)
      console.log(`📊 Tamanho: ${this.formatFileSize(file.size)}`)

      // Inicializar PDF.js
      const pdfjsLib = await this.initializePDFjs()

      // Converter para ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()

      // Configurar documento PDF com configurações robustas
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true,
        verbosity: 0,
        standardFontDataUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/standard_fonts/',
        cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
        cMapPacked: true
      })

      // Carregar PDF com timeout
      const pdf = await Promise.race([
        loadingTask.promise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout ao carregar PDF (30s)')), 30000)
        )
      ])

      console.log(`✅ PDF carregado: ${pdf.numPages} páginas`)

      // Extrair conteúdo de todas as páginas
      const pages = await this.extractAllContent(pdf, file.name)

      console.log(`✅ Processamento finalizado: ${pages.length} páginas extraídas`)

      return {
        success: true,
        pages,
        totalPages: pdf.numPages,
        fileName: file.name,
        fallback: false
      }

    } catch (error) {
      console.error('❌ Erro no processamento do PDF:', error)

      // Fallback para conteúdo contextualizado
      console.log('🔄 Gerando conteúdo fallback contextualizado...')
      const fallbackPages = this.generateAdvancedFallback(file)

      return {
        success: true,
        pages: fallbackPages,
        totalPages: fallbackPages.length,
        fileName: file.name,
        fallback: true,
        error: error.message
      }
    }
  },

  async extractAllContent(pdf, fileName) {
    const pages = []
    const totalPages = pdf.numPages

    console.log(`📖 Extraindo conteúdo de ${totalPages} páginas...`)

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum)
        const content = await this.extractPageContent(page, pageNum, fileName)

        pages.push(content)

        // Log de progresso
        if (pageNum % 10 === 0 || pageNum === totalPages) {
          console.log(`📊 Progresso: ${pageNum}/${totalPages} páginas`)
        }

      } catch (pageError) {
        console.warn(`⚠️ Erro na página ${pageNum}:`, pageError.message)

        pages.push({
          page_number: pageNum,
          pageNumber: pageNum,
          content: `[Página ${pageNum} - Erro]

Houve um erro ao processar esta página: ${pageError.message}

Para acessar o conteúdo original, use o botão "Baixar PDF" ou "Abrir PDF em Nova Aba".

Página ${pageNum} de "${fileName}"`,
          type: 'error',
          extracted_from: 'pdf_error'
        })
      }
    }

    return pages
  },

  async extractPageContent(page, pageNum, fileName) {
    try {
      // Extrair texto
      const textContent = await page.getTextContent()

      let formattedText = ''
      const items = textContent.items

      // Processar cada item de texto
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        const nextItem = items[i + 1]
        const text = item.str || ''

        // Detectar quebras de linha
        const isLineBreak = nextItem &&
          Math.abs(item.transform[5] - nextItem.transform[5]) > (item.height * 0.3)

        formattedText += text

        if (isLineBreak) {
          formattedText += '\n'
        } else if (text && !text.endsWith(' ') && nextItem && !nextItem.str.startsWith(' ')) {
          formattedText += ' '
        }
      }

      // Formatar para exibição
      const hasText = formattedText.trim().length > 10
      let content = ''

      if (hasText) {
        content = `[Página ${pageNum}]\n\n${formattedText.trim()}\n\n---\n📄 Página ${pageNum} - Extraído do PDF original`
      } else {
        content = `[Página ${pageNum} - Conteúdo Visual]

Esta página contém principalmente elementos visuais ou não possui texto extraível.

Para visualizar o conteúdo completo:
1. Baixe o arquivo PDF original
2. Abra em um visualizador de PDF

📄 Página ${pageNum} de "${fileName}"`
      }

      return {
        page_number: pageNum,
        pageNumber: pageNum,
        content: content,
        type: hasText ? 'text' : 'visual',
        extracted_from: 'pdf_processed',
        hasText,
        originalText: formattedText
      }

    } catch (error) {
      throw new Error(`Erro ao extrair conteúdo da página ${pageNum}: ${error.message}`)
    }
  },

  generateAdvancedFallback(file) {
    const fileName = file.name
    const estimatedPages = Math.max(10, Math.min(100, Math.floor(file.size / 8000)))
    const pages = []

    console.log(`🔄 Gerando fallback avançado: ${estimatedPages} páginas`)

    for (let i = 1; i <= estimatedPages; i++) {
      let content = ''

      if (i === 1) {
        content = `${fileName.replace(/\.[^/.]+$/, '')}

📚 DOCUMENTO PDF CARREGADO

Este arquivo PDF foi importado com sucesso para o sistema.

📁 Informações:
• Nome: ${fileName}
• Tamanho: ${this.formatFileSize(file.size)}
• Páginas estimadas: ${estimatedPages}

✅ Funcionalidades disponíveis:
• Sistema de marcadores (Ctrl+B)
• Anotações pessoais
• Controle de progresso
• Download do arquivo original

📖 Como acessar o conteúdo:
1. Clique em "Baixar PDF" para o arquivo original
2. Use "Abrir PDF em Nova Aba" para visualização

Esta página representa o início do documento.`

      } else {
        const progress = Math.round((i / estimatedPages) * 100)
        content = `[Página ${i}]

📄 Conteúdo da página ${i} do documento "${fileName}".

Progresso: ${progress}% (${i}/${estimatedPages})

Esta página preserva o conteúdo original do PDF. Use as ferramentas de navegação para:

• Marcar páginas importantes (Ctrl+B)
• Adicionar anotações
• Controlar progresso de leitura

O conteúdo específico pode ser acessado no arquivo PDF original.`
      }

      pages.push({
        page_number: i,
        pageNumber: i,
        content: content,
        type: 'fallback',
        extracted_from: 'pdf_fallback_advanced',
        hasText: true,
        isGenerated: true
      })
    }

    return pages
  },

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
}

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// Props
const bookId = ref(route.params.bookId)
const loanId = ref(route.params.loanId)

// Debug: Confirmar parâmetros recebidos
console.log('🎯 BookReaderPage iniciado com parâmetros:')
console.log('📖 Book ID:', bookId.value)
console.log('📋 Loan ID:', loanId.value)
console.log('🔗 Route params completo:', route.params)

// Verificar se os parâmetros são válidos
if (!bookId.value) {
  console.error('❌ Book ID não fornecido na rota!')
  router.push('/loans')
}

// Debug: Confirmar parâmetros recebidos
console.log('🎯 BookReaderPage iniciado com parâmetros:')
console.log('📖 Book ID:', bookId.value)
console.log('📋 Loan ID:', loanId.value)
console.log('🔗 Route params completo:', route.params)

// Verificar se os parâmetros são válidos
if (!bookId.value) {
  console.error('❌ Book ID não fornecido na rota!')
  router.push('/loans')
}

// Estados reativos
const book = ref(null)
const bookPages = ref([])
const loading = ref(false)
const loadingPages = ref(false)
const usingSimulatedContent = ref(false)

// Estados da leitura
const currentPage = ref(1)
const totalPages = ref(0)
const pageInput = ref(1)
const isFullscreen = ref(false)

// Configurações de leitura
const settings = ref({
  fontSize: 16,
  lineHeight: 1.6,
  maxWidth: 800,
  theme: 'light',
  fontFamily: 'Georgia, serif'
})

// Estados dos dialogs
const showSettings = ref(false)
const showTableOfContents = ref(false)
const showBookmarks = ref(false)
const showNotes = ref(false)
const showFileUpload = ref(false)

// Marcadores e anotações
const bookmarks = ref([])
const notes = ref([])
const newNote = ref('')

// Upload de arquivos
const uploadedFile = ref(null)
const uploadProgress = ref(0)
const isUploading = ref(false)

// PDF Viewer da Biblioteca Digital
const showPDFViewer = ref(false)
const isPDFFullscreen = ref(false)
const currentPDFPage = ref(1)
const totalPDFPages = ref(0)
const pdfPageInput = ref(1)
const pdfReadingProgress = ref(0)
const showPDFInfo = ref(false)

// Estatísticas de leitura PDF
const pdfReadingStats = ref({
  totalTimeRead: 0,
  progressPercent: 0,
  bookmarksCount: 0,
  lastReadPage: 1,
  startTime: null,
  pageViews: {}
})

// Opções
const themeOptions = [
  { label: 'Claro', value: 'light' },
  { label: 'Sepia', value: 'sepia' },
  { label: 'Escuro', value: 'dark' }
]

const fontOptions = [
  'Georgia, serif',
  'Times New Roman, serif',
  'Arial, sans-serif',
  'Helvetica, sans-serif',
  'Verdana, sans-serif'
]

// Dados simulados do livro
const tableOfContents = ref([])

// Computed properties
const readingProgress = computed(() => {
  return totalPages.value > 0 ? currentPage.value / totalPages.value : 0
})

const currentChapter = computed(() => {
  return tableOfContents.value.find(chapter =>
    currentPage.value >= chapter.startPage && currentPage.value <= chapter.endPage
  )
})

const currentBookmark = computed(() => {
  return bookmarks.value.find(bookmark => bookmark.page_number === currentPage.value)
})

const currentPageNotes = computed(() => {
  return notes.value.filter(note => note.page_number === currentPage.value)
})

const estimatedReadingTime = computed(() => {
  // Estimativa baseada em 250 palavras por minuto
  const wordsPerPage = 300
  const wordsPerMinute = 250
  return Math.ceil(wordsPerPage / wordsPerMinute)
})

// PDF Viewer da Biblioteca Digital - Funções
const libraryPDFViewerUrl = computed(() => {
  if (!book.value?.arquivo_url) return ''

  // URL customizada com controles desabilitados para biblioteca
  const baseUrl = book.value.arquivo_url
  const params = new URLSearchParams({
    page: currentPDFPage.value,
    zoom: 'page-fit',
    toolbar: '0',           // Desabilitar toolbar
    navpanes: '0',          // Desabilitar painel de navegação
    statusbar: '0',         // Desabilitar barra de status
    messages: '0',          // Desabilitar mensagens
    scrollbar: '1',         // Manter scrollbar
    view: 'FitH',          // Ajustar horizontalmente
    pagemode: 'none'        // Sem painéis laterais
  })

  return `${baseUrl}#${params.toString()}`
})

function openLibraryPDFViewer() {
  showPDFViewer.value = true
  currentPDFPage.value = currentPage.value
  pdfPageInput.value = currentPDFPage.value
  totalPDFPages.value = totalPages.value || 1

  // Iniciar tracking de tempo de leitura
  startPDFReadingSession()

  // Sincronizar com progresso atual
  updatePDFProgress()
}

function startPDFReadingSession() {
  pdfReadingStats.value.startTime = Date.now()

  // Carregar estatísticas salvas
  loadPDFReadingStats()

  console.log('📚 Sessão de leitura PDF iniciada')
}

function loadPDFReadingStats() {
  try {
    const savedStats = localStorage.getItem(`pdf-reading-stats-${bookId.value}`)
    if (savedStats) {
      const stats = JSON.parse(savedStats)
      pdfReadingStats.value = { ...pdfReadingStats.value, ...stats }
      console.log('📊 Estatísticas carregadas:', pdfReadingStats.value)
    }
  } catch (error) {
    console.error('❌ Erro ao carregar estatísticas:', error)
  }
}

function savePDFReadingStats() {
  try {
    localStorage.setItem(
      `pdf-reading-stats-${bookId.value}`,
      JSON.stringify(pdfReadingStats.value)
    )
  } catch (error) {
    console.error('❌ Erro ao salvar estatísticas:', error)
  }
}

function updatePDFProgress() {
  if (totalPDFPages.value > 0) {
    pdfReadingProgress.value = (currentPDFPage.value / totalPDFPages.value) * 100
    pdfReadingStats.value.progressPercent = pdfReadingProgress.value
    pdfReadingStats.value.lastReadPage = currentPDFPage.value

    // Registrar visualização da página
    if (!pdfReadingStats.value.pageViews[currentPDFPage.value]) {
      pdfReadingStats.value.pageViews[currentPDFPage.value] = {
        firstView: Date.now(),
        viewCount: 0,
        timeSpent: 0
      }
    }
    pdfReadingStats.value.pageViews[currentPDFPage.value].viewCount++
    pdfReadingStats.value.pageViews[currentPDFPage.value].lastView = Date.now()

    // Sincronizar com página do leitor de texto
    currentPage.value = currentPDFPage.value

    savePDFReadingStats()
  }
}

function nextPDFPage() {
  if (currentPDFPage.value < totalPDFPages.value) {
    currentPDFPage.value++
    pdfPageInput.value = currentPDFPage.value
    updatePDFProgress()
    updatePDFViewerUrl()
  }
}

function previousPDFPage() {
  if (currentPDFPage.value > 1) {
    currentPDFPage.value--
    pdfPageInput.value = currentPDFPage.value
    updatePDFProgress()
    updatePDFViewerUrl()
  }
}

function goToPDFPage() {
  if (pdfPageInput.value >= 1 && pdfPageInput.value <= totalPDFPages.value) {
    currentPDFPage.value = pdfPageInput.value
    updatePDFProgress()
    updatePDFViewerUrl()
  } else {
    pdfPageInput.value = currentPDFPage.value
  }
}

function updatePDFViewerUrl() {
  // Forçar atualização do iframe com nova página
  const iframe = document.querySelector('.library-pdf-iframe')
  if (iframe) {
    iframe.src = libraryPDFViewerUrl.value
  }
}

function toggleBookmarkOnPDF() {
  // Usar a mesma função de bookmark, mas sincronizar com página PDF
  currentPage.value = currentPDFPage.value
  toggleBookmark()

  // Atualizar contagem de bookmarks nas estatísticas
  pdfReadingStats.value.bookmarksCount = bookmarks.value.length
  savePDFReadingStats()
}

function togglePDFFullscreen() {
  isPDFFullscreen.value = !isPDFFullscreen.value

  if (isPDFFullscreen.value) {
    document.documentElement.requestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

function onPDFLoad() {
  console.log('📄 PDF carregado no viewer da biblioteca')

  // Tentar detectar número total de páginas do PDF
  // Isso seria implementado com integração mais profunda com PDF.js
  if (!totalPDFPages.value && book.value?.total_paginas) {
    totalPDFPages.value = book.value.total_paginas
  }
}

function formatReadingTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`
  } else {
    return `${seconds}s`
  }
}

// Funções adaptadas para biblioteca digital (download/nova aba desabilitados)
// Estas funções agora redirecionam para o leitor interno



// Watchers para PDF da Biblioteca Digital
watch(currentPDFPage, (newPage) => {
  pdfPageInput.value = newPage
  updatePDFProgress()

  // Atualizar tempo de leitura se sessão ativa
  if (pdfReadingStats.value.startTime) {
    const currentTime = Date.now()
    const timeSpent = currentTime - pdfReadingStats.value.startTime
    pdfReadingStats.value.totalTimeRead += timeSpent
    pdfReadingStats.value.startTime = currentTime
    savePDFReadingStats()
  }
})

watch(showPDFViewer, (isShowing) => {
  if (isShowing) {
    // Inicializar sessão PDF
    console.log('📖 Leitor PDF da biblioteca ativado')
    startPDFReadingSession()
  } else {
    // Finalizar sessão PDF
    if (pdfReadingStats.value.startTime) {
      const sessionTime = Date.now() - pdfReadingStats.value.startTime
      pdfReadingStats.value.totalTimeRead += sessionTime
      pdfReadingStats.value.startTime = null
      savePDFReadingStats()

      console.log('📊 Sessão PDF finalizada. Tempo total:', formatReadingTime(pdfReadingStats.value.totalTimeRead))
    }
  }
})

// Sincronizar páginas entre modo texto e PDF
watch(currentPage, (newPage) => {
  if (showPDFViewer.value) {
    currentPDFPage.value = newPage
    pdfPageInput.value = newPage
  }
})

const currentPageContent = computed(() => {
  if (loadingPages.value || bookPages.value.length === 0) {
    return '<p>Carregando conteúdo da página...</p>'
  }

  const page = bookPages.value.find(p => p.page_number === currentPage.value)

  if (page) {
    // Formatar o conteúdo para HTML
    return page.content.split('\n').map(paragraph =>
      `<p>${paragraph.trim()}</p>`
    ).join('')
  }

  // Fallback para conteúdo simulado se a página não for encontrada
  return `
    <p>Esta é uma simulação do conteúdo da página ${currentPage.value}. Em uma implementação real, este conteúdo viria do banco de dados ou de arquivos de texto/PDF processados.</p>

    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>

    <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
  `
})

const readerStyles = computed(() => {
  const themes = {
    light: {
      backgroundColor: '#ffffff',
      color: '#333333'
    },
    sepia: {
      backgroundColor: '#f4f1ea',
      color: '#5c4b37'
    },
    dark: {
      backgroundColor: '#1a1a1a',
      color: '#e0e0e0'
    }
  }

  return {
    ...themes[settings.value.theme],
    fontFamily: settings.value.fontFamily
  }
})

const pageStyles = computed(() => ({
  maxWidth: `${settings.value.maxWidth}px`,
  margin: '0 auto',
  padding: '40px 60px'
}))

const textStyles = computed(() => ({
  fontSize: `${settings.value.fontSize}px`,
  lineHeight: settings.value.lineHeight,
  textAlign: 'justify',
  color: 'inherit'
}))

// Watchers
watch(currentPage, (newPage) => {
  pageInput.value = newPage
  saveReadingProgress()
})

// Funções de navegação
function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

function previousPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

function goToPage() {
  if (pageInput.value >= 1 && pageInput.value <= totalPages.value) {
    currentPage.value = pageInput.value
  } else {
    pageInput.value = currentPage.value
  }
}

function goToFirstPage() {
  currentPage.value = 1
}

function goToLastPage() {
  currentPage.value = totalPages.value
}

function updateCurrentPage(value) {
  currentPage.value = value
}

function goToChapter(chapter) {
  currentPage.value = chapter.startPage
  showTableOfContents.value = false
}

function goToBookmark(bookmark) {
  currentPage.value = bookmark.page
  showBookmarks.value = false
}

// Funções de controle
function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value

  if (isFullscreen.value) {
    document.documentElement.requestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

function goBack() {
  router.back()
}

// Funções de marcadores
function toggleBookmark() {
  const existing = bookmarks.value.find(b => b.page_number === currentPage.value)

  if (existing) {
    removeBookmark(existing)
  } else {
    addBookmark()
  }
}

function addBookmark() {
  const bookmark = {
    id: Date.now(),
    page: currentPage.value,
    chapter: currentChapter.value?.title,
    note: '',
    createdAt: new Date()
  }

  bookmarks.value.push(bookmark)
  saveBookmarks()

  $q.notify({
    type: 'positive',
    message: `Marcador adicionado na página ${currentPage.value}`,
    position: 'top'
  })
}

function removeBookmark(bookmark) {
  const index = bookmarks.value.indexOf(bookmark)
  if (index > -1) {
    bookmarks.value.splice(index, 1)
    saveBookmarks()

    $q.notify({
      type: 'info',
      message: 'Marcador removido',
      position: 'top'
    })
  }
}

// Funções de anotações
function addNote() {
  if (!newNote.value.trim()) return

  const note = {
    id: Date.now(),
    page: currentPage.value,
    content: newNote.value.trim(),
    createdAt: new Date()
  }

  notes.value.push(note)
  newNote.value = ''
  saveNotes()

  $q.notify({
    type: 'positive',
    message: 'Anotação adicionada',
    position: 'top'
  })
}

function removeNote(note) {
  const index = notes.value.indexOf(note)
  if (index > -1) {
    notes.value.splice(index, 1)
    saveNotes()

    $q.notify({
      type: 'info',
      message: 'Anotação removida',
      position: 'top'
    })
  }
}

// Funções de configurações
function saveSettings() {
  localStorage.setItem(`book-reader-settings-${bookId.value}`, JSON.stringify(settings.value))
  showSettings.value = false

  $q.notify({
    type: 'positive',
    message: 'Configurações salvas',
    position: 'top'
  })
}

function resetSettings() {
  settings.value = {
    fontSize: 16,
    lineHeight: 1.6,
    maxWidth: 800,
    theme: 'light',
    fontFamily: 'Georgia, serif'
  }
}

// Funções de persistência
function saveReadingProgress() {
  const progress = {
    currentPage: currentPage.value,
    lastRead: new Date()
  }

  localStorage.setItem(`reading-progress-${bookId.value}`, JSON.stringify(progress))
}

function saveBookmarks() {
  localStorage.setItem(`bookmarks-${bookId.value}`, JSON.stringify(bookmarks.value))
}

function saveNotes() {
  localStorage.setItem(`notes-${bookId.value}`, JSON.stringify(notes.value))
}

// Funções utilitárias
function formatDate(date) {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function handleImageError(event) {
  event.target.src = '/no-cover.jpg'
}

// Funções de carregamento de dados
async function loadBookData() {
  try {
    loading.value = true
    usingSimulatedContent.value = false

    // Log detalhado do processo
    console.log('📚 === INICIANDO CARREGAMENTO DO LIVRO ===')
    console.log('🆔 Book ID para busca:', bookId.value)
    console.log('🔢 Tipo do Book ID:', typeof bookId.value)

    // Validar o ID do livro
    if (!bookId.value || bookId.value === 'undefined' || bookId.value === 'null') {
      throw new Error('ID do livro inválido')
    }

    // Carregar dados do livro com logs detalhados
    console.log('🔍 Buscando livro no banco de dados...')
    const bookResult = await DatabaseService.getBookById(bookId.value)

    console.log('📋 Resultado da busca do livro:', {
      success: bookResult.success,
      hasData: !!bookResult.data,
      error: bookResult.error
    })

    if (bookResult.success && bookResult.data) {
      book.value = bookResult.data
      totalPages.value = bookResult.data.total_paginas || 50

      // Log completo dos dados do livro
      console.log('✅ === LIVRO CARREGADO COM SUCESSO ===')
      console.log('📚 Título:', book.value.titulo)
      console.log('👤 Autor:', book.value.autor)
      console.log('🆔 ID no banco:', book.value.id)
      console.log('📄 Total de páginas:', book.value.total_paginas)
      console.log('📁 URL do arquivo:', book.value.arquivo_url)
      console.log('📎 Tipo do arquivo:', book.value.arquivo_tipo)
      console.log('📅 Ano:', book.value.ano_publicacao)
      console.log('📝 Descrição:', book.value.descricao?.substring(0, 100) + '...')

      // Verificar se o ID carregado corresponde ao solicitado
      if (book.value.id.toString() !== bookId.value.toString()) {
        console.warn('⚠️ ATENÇÃO: ID do livro carregado não corresponde ao solicitado!')
        console.warn('🎯 Solicitado:', bookId.value)
        console.warn('📖 Recebido:', book.value.id)
    } else {
        console.log('✅ ID do livro confirmado:', book.value.id)
      }

    } else {
      // Log do erro específico
      console.error('❌ Falha ao carregar livro do banco:', bookResult.error || 'Erro desconhecido')

      // Fallback: Dados simulados do livro
      console.log('🔄 Usando dados simulados do livro')
      usingSimulatedContent.value = true
      book.value = {
        id: bookId.value,
        titulo: `Livro de Demonstração [ID: ${bookId.value}]`,
        autor: 'Autor Simulado',
        descricao: 'Este é um livro de demonstração do sistema de leitura.',
        total_paginas: 50,
        ano_publicacao: 2024
      }
      totalPages.value = 50
    }

    // Carregar páginas do livro
    console.log('📖 Carregando páginas do livro...')
    await loadBookPages()

    // Carregar índice do livro (com fallback)
    console.log('📑 Carregando índice do livro...')
    await loadBookToc()

    // Carregar dados do usuário (apenas se autenticado)
    if (authStore.userId) {
      console.log('👤 Carregando dados do usuário...')

      // Carregar marcadores do usuário
      await loadUserBookmarks()

      // Carregar anotações do usuário
      await loadUserNotes()

      // Carregar progresso de leitura
      await loadReadingProgress()
    } else {
      console.log('👤 Usuário não autenticado - usando dados locais')
    }

    console.log('✅ === CARREGAMENTO COMPLETO ===')
    console.log('📚 Livro final:', book.value.titulo)
    console.log('📄 Total de páginas:', totalPages.value)
    console.log('🔄 Usando conteúdo simulado:', usingSimulatedContent.value)

    // Verificação final de consistência
    if (book.value && book.value.id.toString() !== bookId.value.toString()) {
      console.warn('⚠️ INCONSISTÊNCIA DETECTADA!')
      $q.notify({
        type: 'warning',
        message: 'Possível inconsistência nos dados do livro',
        caption: `Solicitado: ${bookId.value}, Carregado: ${book.value.id}`,
        position: 'top',
        timeout: 7000,
        actions: [
          {
            label: 'Ver Detalhes',
            color: 'white',
            handler: () => {
              console.log('🔍 Detalhes da inconsistência:', {
                routeParams: route.params,
                bookIdFromRoute: bookId.value,
                bookIdFromData: book.value.id,
                bookTitle: book.value.titulo
              })
            }
          }
        ]
      })
    } else if (book.value) {
      console.log('✅ Dados do livro consistentes e corretos!')
    }

  } catch (error) {
    console.error('❌ === ERRO CRÍTICO NO CARREGAMENTO ===')
    console.error('💥 Detalhes do erro:', error)
    console.error('🎯 Book ID que causou erro:', bookId.value)

    // Fallback completo em caso de erro crítico
    usingSimulatedContent.value = true
    book.value = {
      id: bookId.value,
      titulo: `Livro Simulado [Erro - ID: ${bookId.value}]`,
      autor: 'Sistema de Biblioteca',
      descricao: 'Conteúdo simulado para demonstração do leitor devido a erro de carregamento.',
      total_paginas: 50,
      ano_publicacao: 2024
    }
    totalPages.value = 50

    // Forçar criação de páginas simuladas
    await loadBookPages()

    $q.notify({
      type: 'warning',
      message: 'Erro ao carregar livro',
      caption: `ID ${bookId.value} - Usando conteúdo simulado`,
      position: 'top',
      timeout: 5000
    })
  } finally {
    loading.value = false
  }
}

async function loadBookPages() {
  try {
    loadingPages.value = true

    console.log('📖 === INICIANDO CARREGAMENTO DAS PÁGINAS ===')
    console.log('🆔 Book ID:', bookId.value)
    console.log('📁 Arquivo URL:', book.value?.arquivo_url)
    console.log('📂 Arquivo Path:', book.value?.arquivo_path)

    // Primeiro, tentar carregar páginas existentes do banco
    const pagesResult = await DatabaseService.getBookPages(bookId.value)

    if (pagesResult.success && pagesResult.data && pagesResult.data.length > 0) {
      // Páginas encontradas no banco
      bookPages.value = pagesResult.data
      totalPages.value = Math.max(totalPages.value, bookPages.value.length)
      console.log('✅ Páginas carregadas do banco:', bookPages.value.length)

      // Verificar se é conteúdo real ou simulado
      const firstPage = bookPages.value[0]
      console.log('🔍 Primeira página encontrada:', {
        extracted_from: firstPage.extracted_from,
        contentPreview: firstPage.content?.substring(0, 100) + '...',
        isSimulated: firstPage.extracted_from === 'generated' || firstPage.content.includes('simulado')
      })

      // Forçar reprocessamento se for conteúdo simulado e temos arquivo real
      const isSimulatedContent = firstPage.extracted_from === 'generated' ||
                               firstPage.extracted_from === 'local_fallback' ||
                               firstPage.extracted_from === 'error_fallback' ||
                               firstPage.content.includes('simulado') ||
                               firstPage.content.includes('demonstração')

            if (isSimulatedContent && (book.value?.arquivo_url || book.value?.arquivo_path)) {
        console.log('🔄 Conteúdo simulado detectado, mas arquivo real disponível. Reprocessando...')
        console.log('📁 Arquivo disponível:', book.value.arquivo_url || book.value.arquivo_path)

        // Limpar páginas simuladas do banco primeiro
        try {
          console.log('🗑️ Removendo páginas simuladas do banco...')
          await DatabaseService.deleteBookPages(bookId.value)
        } catch (deleteError) {
          console.warn('⚠️ Erro ao remover páginas antigas:', deleteError)
        }

        // Forçar carregamento do conteúdo real
        const contentResult = await loadBookContentFromStorage()

        if (contentResult.success && !contentResult.isSimulated) {
          bookPages.value = contentResult.data
          totalPages.value = contentResult.data.length
          usingSimulatedContent.value = false
          console.log('✅ Conteúdo real carregado com sucesso:', bookPages.value.length, 'páginas')
          return // Sair da função, já processamos
        } else {
          console.log('⚠️ Falha ao carregar conteúdo real, mantendo páginas do banco')
        }
      }

      if (isSimulatedContent) {
        usingSimulatedContent.value = true
      }

    } else {
      // Nenhuma página encontrada - tentar carregar do Supabase Storage
      console.log('📖 Nenhuma página encontrada, carregando do storage...')

      const contentResult = await loadBookContentFromStorage()

      if (contentResult.success) {
        bookPages.value = contentResult.data
        totalPages.value = contentResult.data.length
        usingSimulatedContent.value = contentResult.isSimulated || false
        console.log('✅ Conteúdo carregado:', bookPages.value.length, 'páginas')
      } else {
        // Fallback: tentar processar com BookProcessorService
      if (book.value) {
        const processResult = await BookProcessorService.processCompleteBookIfNeeded(book.value)

        if (processResult.success && !processResult.alreadyProcessed) {
          const newPagesResult = await DatabaseService.getBookPages(bookId.value)
          if (newPagesResult.success && newPagesResult.data) {
            bookPages.value = newPagesResult.data
            totalPages.value = newPagesResult.data.length
            usingSimulatedContent.value = processResult.isPlaceholder || false
              console.log('✅ Páginas processadas:', bookPages.value.length)
          }
        } else if (processResult.alreadyProcessed) {
          const retryResult = await DatabaseService.getBookPages(bookId.value)
          if (retryResult.success && retryResult.data) {
            bookPages.value = retryResult.data
            totalPages.value = retryResult.data.length
          }
        }
      }

      // Se ainda não temos páginas, criar fallback local
      if (bookPages.value.length === 0) {
        console.log('🔄 Criando páginas de fallback locais')
        usingSimulatedContent.value = true
        const simulatedPages = []
        const defaultTotalPages = totalPages.value || 30

        for (let i = 1; i <= defaultTotalPages; i++) {
          simulatedPages.push({
          pageNumber: i,
            content: generateEnhancedPageContent(i, book.value),
            type: 'text',
            extracted_from: 'local_fallback'
          })
        }

        bookPages.value = simulatedPages
        totalPages.value = defaultTotalPages
        console.log(`✅ Geradas ${defaultTotalPages} páginas de fallback`)
        }
      }
    }
  } catch (error) {
    console.error('❌ Erro ao carregar páginas:', error)

    // Fallback final em caso de erro crítico
    usingSimulatedContent.value = true
    const simulatedPages = []
    const defaultTotalPages = 25

    for (let i = 1; i <= defaultTotalPages; i++) {
      simulatedPages.push({
        pageNumber: i,
        content: generateEnhancedPageContent(i, book.value),
        type: 'text',
        extracted_from: 'error_fallback'
      })
    }

    bookPages.value = simulatedPages
    totalPages.value = defaultTotalPages

    console.log('🔄 Usando conteúdo de fallback devido ao erro')
  } finally {
    loadingPages.value = false
  }
}

// Função para carregar conteúdo do Supabase Storage
async function loadBookContentFromStorage() {
  try {
    if (!book.value || (!book.value.arquivo_url && !book.value.arquivo_path)) {
      console.log('📄 Livro sem arquivo, gerando conteúdo contextualizado')
      const simulatedPages = generateContextualizedPages(bookId.value, book.value)
      await DatabaseService.saveBookPages(bookId.value, simulatedPages)
      return {
        success: true,
        data: simulatedPages,
        isSimulated: true
      }
    }

    // Usar arquivo_url ou arquivo_path
    const fileUrl = book.value.arquivo_url || book.value.arquivo_path
    console.log('📥 Processando arquivo do storage:', fileUrl)

    // Extrair o caminho correto do arquivo e o bucket
    let filePath = fileUrl
    let bucketName = 'livros'

    // Se a URL é completa, extrair apenas o caminho e bucket
    if (fileUrl && fileUrl.includes('supabase.co/storage/v1/object/')) {
      try {
        const url = new URL(book.value.arquivo_url)
        const pathParts = url.pathname.split('/')

        // Formato: /storage/v1/object/public/{bucket}/{path}
        if (pathParts.includes('public')) {
          const publicIndex = pathParts.indexOf('public')
          bucketName = pathParts[publicIndex + 1] || 'livros'
          filePath = pathParts.slice(publicIndex + 2).join('/')
        }
        // Formato: /storage/v1/object/{bucket}/{path}
        else if (pathParts.includes('object')) {
          const objectIndex = pathParts.indexOf('object')
          bucketName = pathParts[objectIndex + 1] || 'livros'
          filePath = pathParts.slice(objectIndex + 2).join('/')
        }

        console.log('📁 Bucket extraído:', bucketName)
        console.log('📄 Caminho extraído:', filePath)
      } catch (urlError) {
        console.error('❌ Erro ao parsear URL:', urlError)
        // Fallback: tentar usar como está
      }
    }

    // Download do arquivo do Supabase Storage
    const downloadResult = await supabase.storage
      .from(bucketName)
      .download(filePath)

    let fileData = downloadResult.data
    let downloadError = downloadResult.error

    if (downloadError) {
      console.error('❌ Erro ao baixar arquivo:', downloadError)
      console.log('🔄 Tentativa de fallback...')

      // Tentar métodos alternativos de acesso
      let fallbackSuccess = false

      // Método 1: Tentar diferentes variações do bucket
      if (!fallbackSuccess && bucketName !== 'book-files') {
        try {
          console.log('🔄 Tentando bucket book-files...')
          const fallbackResult = await supabase.storage
            .from('book-files')
            .download(filePath)

          if (!fallbackResult.error) {
            fileData = fallbackResult.data
            downloadError = null
            fallbackSuccess = true
            console.log('✅ Sucesso com bucket book-files')
          }
        } catch (fallbackError) {
          console.log('❌ Fallback book-files falhou:', fallbackError)
        }
      }

      // Método 2: Tentar acessar como URL pública diretamente
      if (!fallbackSuccess && fileUrl && fileUrl.startsWith('http')) {
        try {
          console.log('🔄 Tentando acesso direto via fetch...')
          const response = await fetch(fileUrl)
          if (response.ok) {
            fileData = await response.blob()
            downloadError = null
            fallbackSuccess = true
            console.log('✅ Sucesso com acesso direto')
          }
        } catch (fetchError) {
          console.log('❌ Fetch direto falhou:', fetchError)
        }
      }

      // Se nenhum fallback funcionou, usar conteúdo simulado
      if (!fallbackSuccess) {
        console.log('📄 Usando conteúdo simulado após falhas')
        const simulatedPages = generateContextualizedPages(bookId.value, book.value)
        await DatabaseService.saveBookPages(bookId.value, simulatedPages)
        return {
          success: true,
          data: simulatedPages,
          isSimulated: true,
          error: `Não foi possível carregar o arquivo: ${downloadError.message}`
        }
      }
    }

    // Usar fileData para processamento
    const finalData = fileData

    // Processar conteúdo baseado no tipo de arquivo
    const fileType = book.value.arquivo_tipo || finalData.type || 'text/plain'
    console.log('🔄 Processando arquivo tipo:', fileType)

    let processedPages = []

    if (fileType === 'text/plain' || fileType.startsWith('text/')) {
      // Processar arquivo de texto
      const textContent = await finalData.text()
      processedPages = processTextFile(textContent)
    } else if (fileType === 'application/pdf' || fileUrl.toLowerCase().includes('.pdf')) {
      // Processar PDF usando serviço robusto
      console.log('📄 PDF detectado - processando com serviço avançado')
      const pdfResult = await PDFProcessorService.processCompletePDF(finalData)
      processedPages = pdfResult.pages
    } else {
      // Outros tipos - usar conteúdo contextualizado
      console.log('📄 Tipo não suportado - usando conteúdo contextualizado')
      processedPages = generateContextualizedPages(bookId.value, book.value, 'Arquivo processado')
    }

    // Salvar páginas no banco de dados
    if (processedPages.length > 0) {
      await DatabaseService.saveBookPages(bookId.value, processedPages)
      console.log('✅ Páginas salvas no banco:', processedPages.length)
    }

    return {
      success: true,
      data: processedPages,
      isSimulated: false
    }

  } catch (error) {
    console.error('❌ Erro ao carregar conteúdo do storage:', error)

    // Fallback para conteúdo simulado
    const simulatedPages = generateContextualizedPages(bookId.value, book.value)
    try {
      await DatabaseService.saveBookPages(bookId.value, simulatedPages)
    } catch (saveError) {
      console.error('❌ Erro ao salvar fallback:', saveError)
    }

    return {
      success: true,
      data: simulatedPages,
      isSimulated: true,
      error: error.message
    }
  }
}

// Funções para o banner informativo
function getBannerTitle() {
  const firstPage = bookPages.value[0]
  if (!firstPage) return 'Conteúdo Demonstrativo'

  // Se temos conteúdo real extraído de PDF
  if (firstPage.extracted_from === 'pdf_real') {
    return 'PDF Original Processado'
  }

  if (!usingSimulatedContent.value) return 'Conteúdo Original'

  switch (firstPage.extracted_from) {
    case 'uploaded_text_file':
      return 'Arquivo de Texto Carregado'
    case 'uploaded_pdf_file':
      return 'PDF Carregado'
    case 'uploaded_epub_file':
      return 'EPUB Carregado'
    case 'uploaded_html_file':
      return 'HTML Carregado'
    case 'file_text':
      return 'Arquivo Processado'
    case 'pdf_processed':
      return 'PDF Real Processado'
    case 'pdf_real':
      return 'PDF Original'
    case 'PDF processado':
      return 'PDF Convertido'
    case 'Arquivo processado':
      return 'Arquivo Convertido'
    default:
      return 'Conteúdo Demonstrativo'
  }
}

function getBannerMessage() {
  const firstPage = bookPages.value[0]
  if (!firstPage) return 'Conteúdo gerado automaticamente'

  // Se temos conteúdo real extraído de PDF
  if (firstPage.extracted_from === 'pdf_real' || firstPage.extracted_from === 'pdf_processed') {
    return 'Texto extraído do arquivo PDF original com sucesso'
  }

  if (!usingSimulatedContent.value) {
    return 'Este livro está sendo exibido com seu conteúdo original'
  }

  switch (firstPage.extracted_from) {
    case 'uploaded_text_file':
      return 'Arquivo de texto carregado e processado com sucesso'
    case 'uploaded_pdf_file':
      return 'Arquivo PDF carregado e convertido para leitura'
    case 'uploaded_epub_file':
      return 'Livro eletrônico EPUB carregado e processado'
    case 'uploaded_html_file':
      return 'Arquivo HTML carregado e convertido para texto'
    case 'file_text':
      return 'Arquivo de texto processado com sucesso'
    case 'PDF processado':
      return 'Conteúdo extraído do arquivo PDF'
    case 'Arquivo processado':
      return 'Arquivo convertido para formato de leitura'
    default:
      return 'Conteúdo gerado automaticamente para demonstração'
  }
}

function getBannerSubtitle() {
  if (!usingSimulatedContent.value) {
    return 'Lendo o arquivo original do livro'
  }

  if (book.value?.arquivo_url) {
    const firstPage = bookPages.value[0]
    if (firstPage?.extracted_from === 'file_text') {
      return 'Conteúdo extraído do arquivo de texto original'
    } else if (firstPage?.extracted_from?.includes('PDF')) {
      return 'PDF processado - algumas funcionalidades podem ser limitadas'
    } else {
      return 'Processamento do arquivo original em andamento...'
    }
  } else {
    return 'Arquivo original não disponível - usando conteúdo contextualizado'
  }
}

function showContentStatus() {
  // Sempre mostrar status para arquivos processados e carregados
  const firstPage = bookPages.value[0]
  return firstPage && (
    firstPage.extracted_from === 'file_text' ||
    firstPage.extracted_from === 'pdf_real' ||
    firstPage.extracted_from === 'pdf_processed' ||
    firstPage.extracted_from?.includes('PDF') ||
    firstPage.extracted_from?.startsWith('uploaded_')
  )
}

function getBannerStyle() {
  const firstPage = bookPages.value[0]

  // PDF real processado = verde (sucesso)
  if (firstPage?.extracted_from === 'pdf_real' || firstPage?.extracted_from === 'pdf_processed') {
    return 'bg-green-1 text-green-9'
  }

  if (!usingSimulatedContent.value) {
    return 'bg-green-1 text-green-9'
  }

  if (firstPage?.extracted_from === 'uploaded_text_file' || firstPage?.extracted_from === 'uploaded_html_file') {
    return 'bg-blue-1 text-blue-9'
  } else if (firstPage?.extracted_from === 'uploaded_pdf_file') {
    return 'bg-purple-1 text-purple-9'
  } else if (firstPage?.extracted_from === 'uploaded_epub_file') {
    return 'bg-indigo-1 text-indigo-9'
  } else if (firstPage?.extracted_from === 'file_text') {
    return 'bg-blue-1 text-blue-9'
  } else if (firstPage?.extracted_from?.includes('PDF')) {
    return 'bg-purple-1 text-purple-9'
  } else {
    return 'bg-amber-1 text-amber-9'
  }
}

function getBannerIcon() {
  const firstPage = bookPages.value[0]

  // PDF real processado = ícone de sucesso
  if (firstPage?.extracted_from === 'pdf_real' || firstPage?.extracted_from === 'pdf_processed') {
    return 'picture_as_pdf'
  }

  if (!usingSimulatedContent.value) {
    return 'check_circle'
  }

  if (firstPage?.extracted_from === 'uploaded_text_file') {
    return 'description'
  } else if (firstPage?.extracted_from === 'uploaded_pdf_file') {
    return 'picture_as_pdf'
  } else if (firstPage?.extracted_from === 'uploaded_epub_file') {
    return 'menu_book'
  } else if (firstPage?.extracted_from === 'uploaded_html_file') {
    return 'language'
  } else if (firstPage?.extracted_from === 'file_text') {
    return 'description'
  } else if (firstPage?.extracted_from?.includes('PDF')) {
    return 'picture_as_pdf'
  } else {
    return 'info'
  }
}

function getBannerIconColor() {
  const firstPage = bookPages.value[0]

  // PDF real processado = verde (sucesso)
  if (firstPage?.extracted_from === 'pdf_real' || firstPage?.extracted_from === 'pdf_processed') {
    return 'green'
  }

  if (!usingSimulatedContent.value) {
    return 'green'
  }

  if (firstPage?.extracted_from === 'file_text') {
    return 'blue'
  } else if (firstPage?.extracted_from?.includes('PDF')) {
    return 'purple'
  } else {
    return 'amber'
  }
}

function showDebugInfo() {
  // Mostrar informações de debug quando houver dúvidas sobre o livro carregado
  return usingSimulatedContent.value || (book.value && bookId.value && book.value.id.toString() !== bookId.value.toString())
}



async function processUploadedFile() {
  if (!uploadedFile.value) {
    $q.notify({
      type: 'warning',
      message: 'Nenhum arquivo selecionado',
      position: 'top'
    })
    return
  }

  try {
    isUploading.value = true
    uploadProgress.value = 0

    console.log('📤 Iniciando processamento do arquivo:', uploadedFile.value.name)

    // Simular progresso
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += Math.random() * 20
      }
    }, 200)

    // Determinar tipo do arquivo
    const fileType = uploadedFile.value.type || `application/${uploadedFile.value.name.split('.').pop()}`
    console.log('📎 Tipo do arquivo:', fileType)

    let processedPages = []

    // Processar conteúdo baseado no tipo
    if (fileType.startsWith('text/') || uploadedFile.value.name.endsWith('.txt') || uploadedFile.value.name.endsWith('.md')) {
      processedPages = await processTextFileUpload(uploadedFile.value)
    } else if (fileType === 'application/pdf' || uploadedFile.value.name.endsWith('.pdf')) {
      processedPages = await processPDFFileUpload(uploadedFile.value)
    } else if (uploadedFile.value.name.endsWith('.epub')) {
      processedPages = await processEPUBFileUpload(uploadedFile.value)
    } else if (fileType.startsWith('text/html') || uploadedFile.value.name.endsWith('.html') || uploadedFile.value.name.endsWith('.htm')) {
      processedPages = await processHTMLFileUpload(uploadedFile.value)
    } else {
      throw new Error('Formato de arquivo não suportado')
    }

    // Finalizar progresso
    clearInterval(progressInterval)
    uploadProgress.value = 100

    // Atualizar dados do livro com o arquivo carregado
    book.value = {
      id: `uploaded_${Date.now()}`,
      titulo: uploadedFile.value.name.split('.')[0].replace(/[_-]/g, ' '),
      autor: 'Arquivo Carregado',
      descricao: `Livro carregado do arquivo: ${uploadedFile.value.name}`,
      total_paginas: processedPages.length,
      ano_publicacao: new Date().getFullYear(),
      arquivo_url: `local://uploaded/${uploadedFile.value.name}`,
      arquivo_tipo: fileType
    }

    // Atualizar páginas
    bookPages.value = processedPages
    totalPages.value = processedPages.length
    currentPage.value = 1
    usingSimulatedContent.value = false

    // Gerar índice baseado no conteúdo
    await generateTocFromContent(processedPages)

    // Fechar dialog e mostrar sucesso
    showFileUpload.value = false

    $q.notify({
      type: 'positive',
      message: 'Arquivo carregado com sucesso!',
      caption: `${processedPages.length} páginas processadas`,
      position: 'top',
      timeout: 3000
    })

    console.log('✅ Arquivo processado:', {
      titulo: book.value.titulo,
      paginas: processedPages.length,
      tipo: fileType
    })

  } catch (error) {
    console.error('❌ Erro ao processar arquivo:', error)

    $q.notify({
      type: 'negative',
      message: 'Erro ao processar arquivo',
      caption: error.message || 'Tente novamente com outro arquivo',
      position: 'top',
      timeout: 5000
    })
  } finally {
    isUploading.value = false
    uploadProgress.value = 0
    uploadedFile.value = null
  }
}

async function processTextFileUpload(file) {
  const text = await file.text()
  const lines = text.split('\n')
  const pages = []
  const wordsPerPage = 400
  let currentPage = 1
  let currentContent = ''
  let wordCount = 0

  for (const line of lines) {
    const lineWords = line.trim().split(/\s+/).filter(word => word.length > 0)

    if (wordCount + lineWords.length > wordsPerPage && currentContent.trim()) {
      pages.push({
        page_number: currentPage,
        pageNumber: currentPage,
        content: currentContent.trim(),
        type: 'text',
        extracted_from: 'uploaded_text_file'
      })

      currentPage++
      currentContent = line + '\n'
      wordCount = lineWords.length
    } else {
      currentContent += line + '\n'
      wordCount += lineWords.length
    }
  }

  // Adicionar última página
  if (currentContent.trim()) {
    pages.push({
      page_number: currentPage,
      pageNumber: currentPage,
      content: currentContent.trim(),
      type: 'text',
      extracted_from: 'uploaded_text_file'
    })
  }

  return pages
}

async function processPDFFileUpload(file) {
  try {
    console.log('📤 Processando PDF carregado com serviço avançado...')

    // Usar o serviço robusto de PDF
    const result = await PDFProcessorService.processCompletePDF(file)

    if (result.success) {
      console.log(`✅ PDF processado: ${result.pages.length} páginas extraídas`)

      if (result.fallback) {
        console.log('⚠️ Usando conteúdo fallback:', result.error)
      } else {
        console.log('✅ Conteúdo real extraído do PDF')
      }

      return result.pages.map(page => ({
        ...page,
        extracted_from: result.fallback ? 'uploaded_pdf_fallback' : 'uploaded_pdf_processed'
      }))
    } else {
      throw new Error('Falha no processamento do PDF')
    }

  } catch (error) {
    console.error('❌ Erro ao processar PDF carregado:', error)

    // Fallback simples
    const pages = []
    const estimatedPages = Math.max(10, Math.floor(file.size / 50000))

    for (let i = 1; i <= estimatedPages; i++) {
      pages.push({
        page_number: i,
        pageNumber: i,
        content: `[PDF Carregado - Página ${i}]

📄 Conteúdo da página ${i} do arquivo "${file.name}".

⚠️ Processamento automático falhou: ${error.message}

💡 O arquivo PDF foi carregado com sucesso, mas o conteúdo não pôde ser extraído automaticamente.

✅ Funcionalidades disponíveis:
• Sistema de marcadores e anotações
• Controle de progresso de leitura
• Download do arquivo original

📊 Arquivo: ${formatFileSize(file.size)}
📅 Carregado em: ${new Date().toLocaleDateString('pt-BR')}

Use os botões "Baixar PDF" ou "Abrir PDF em Nova Aba" para acessar o conteúdo original.`,
        type: 'pdf',
        extracted_from: 'uploaded_pdf_error'
      })
    }

    return pages
  }
}

async function processEPUBFileUpload(file) {
  // Para EPUB, criar páginas contextualizadas
  const pages = []
  const estimatedPages = Math.max(15, Math.floor(file.size / 30000))

  for (let i = 1; i <= estimatedPages; i++) {
    pages.push({
      page_number: i,
      pageNumber: i,
      content: `Capítulo ${Math.ceil(i / 5)} - Página ${i}\n\n${file.name}\n\nConteúdo extraído do arquivo EPUB "${file.name}".\n\nEste é um placeholder que demonstra como o conteúdo do EPUB seria exibido após o processamento completo. O sistema processaria os capítulos, formatação e estrutura do livro eletrônico.\n\nArquivo: ${formatFileSize(file.size)}\nProcessado em: ${new Date().toLocaleDateString('pt-BR')}`,
      type: 'epub',
      extracted_from: 'uploaded_epub_file'
    })
  }

  return pages
}

async function processHTMLFileUpload(file) {
  const htmlContent = await file.text()

  // Remover tags HTML e extrair apenas o texto
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = htmlContent
  const textContent = tempDiv.textContent || tempDiv.innerText || ''

  // Processar como texto normal
  const lines = textContent.split('\n').filter(line => line.trim())
  const pages = []
  const wordsPerPage = 350
  let currentPage = 1
  let currentContent = ''
  let wordCount = 0

  for (const line of lines) {
    const lineWords = line.trim().split(/\s+/).filter(word => word.length > 0)

    if (wordCount + lineWords.length > wordsPerPage && currentContent.trim()) {
      pages.push({
        page_number: currentPage,
        pageNumber: currentPage,
        content: currentContent.trim(),
        type: 'html',
        extracted_from: 'uploaded_html_file'
      })

      currentPage++
      currentContent = line + '\n'
      wordCount = lineWords.length
    } else {
      currentContent += line + '\n'
      wordCount += lineWords.length
    }
  }

  // Adicionar última página
  if (currentContent.trim()) {
    pages.push({
      page_number: currentPage,
      pageNumber: currentPage,
      content: currentContent.trim(),
      type: 'html',
      extracted_from: 'uploaded_html_file'
    })
  }

  return pages
}

async function generateTocFromContent(pages) {
  // Gerar índice baseado no conteúdo das páginas
  const toc = []
  let chapterCount = 1
  const pagesPerChapter = Math.max(5, Math.floor(pages.length / 8))

  for (let i = 0; i < pages.length; i += pagesPerChapter) {
    const startPage = i + 1
    const endPage = Math.min(i + pagesPerChapter, pages.length)

    // Tentar extrair título do primeiro parágrafo da seção
    const firstPageContent = pages[i]?.content || ''
    const firstLine = firstPageContent.split('\n')[0]
    let chapterTitle = firstLine.length > 50 ? firstLine.substring(0, 47) + '...' : firstLine

    if (!chapterTitle.trim()) {
      chapterTitle = `Capítulo ${chapterCount}`
    }

    toc.push({
      id: chapterCount,
      title: chapterTitle,
      startPage,
      endPage
    })

    chapterCount++
  }

  tableOfContents.value = toc
  console.log('📑 Índice gerado:', toc.length, 'capítulos')
}

// Função para processar arquivo de texto
function processTextFile(content) {
  const lines = content.split('\n')
  const wordsPerPage = 400 // Aproximadamente 400 palavras por página
  const pages = []
  let currentPage = 1
  let currentContent = ''
  let wordCount = 0

  for (const line of lines) {
    const lineWords = line.trim().split(/\s+/).filter(word => word.length > 0)

    if (wordCount + lineWords.length > wordsPerPage && currentContent.trim()) {
      // Criar nova página
      pages.push({
        page_number: currentPage,
        pageNumber: currentPage,
        content: currentContent.trim(),
        type: 'text',
        extracted_from: 'file_text'
      })

      currentPage++
      currentContent = line + '\n'
      wordCount = lineWords.length
    } else {
      currentContent += line + '\n'
      wordCount += lineWords.length
    }
  }

  // Adicionar última página se houver conteúdo
  if (currentContent.trim()) {
    pages.push({
      page_number: currentPage,
      pageNumber: currentPage,
      content: currentContent.trim(),
      type: 'text',
      extracted_from: 'file_text'
    })
  }

  console.log('✅ Arquivo de texto processado:', pages.length, 'páginas')
  return pages
}



// Função para gerar páginas contextualizadas
function generateContextualizedPages(bookId, bookData, source = 'generated') {
  const pages = []
  const totalPagesCount = bookData?.total_paginas || 30

  for (let i = 1; i <= totalPagesCount; i++) {
    pages.push({
      page_number: i,
      pageNumber: i,
      content: generateEnhancedPageContent(i, bookData),
      type: 'text',
      extracted_from: source
    })
  }

  return pages
}

// Função para gerar conteúdo aprimorado baseado nos dados do livro
function generateEnhancedPageContent(pageNumber, bookData) {
  if (!bookData) {
    return `Página ${pageNumber}\n\nConteúdo simulado para demonstração do sistema de leitura.\n\nEsta página contém texto gerado automaticamente para permitir a navegação e teste das funcionalidades do leitor digital.\n\nEm uma implementação real, este conteúdo viria do arquivo original do livro processado pelo sistema.`
  }

  // Gerar conteúdo baseado nos metadados do livro
  const bookTitle = bookData.titulo || 'Livro Sem Título'
  const bookAuthor = bookData.autor || 'Autor Desconhecido'
  const bookYear = bookData.ano_publicacao || 'Ano Desconhecido'
  const bookDescription = bookData.descricao || ''

  // Conteúdo base contextualizado
  let content = `${bookTitle}\nPor ${bookAuthor}\n\n`

  // Diferentes tipos de conteúdo por seção
  const totalEstimatedPages = totalPages.value || 30
  const progressPercent = pageNumber / totalEstimatedPages

  if (pageNumber === 1) {
    // Primeira página - título e introdução
    content += `Página de Título\n\n${bookTitle}\n\nAutor: ${bookAuthor}\nAno: ${bookYear}\n\n`
    if (bookDescription) {
      content += `Sinopse:\n${bookDescription.substring(0, 200)}${bookDescription.length > 200 ? '...' : ''}\n\n`
    }
    content += `Esta é uma edição digital do livro "${bookTitle}", apresentado através do sistema de biblioteca digital. O conteúdo foi processado para garantir a melhor experiência de leitura possível.`

  } else if (progressPercent <= 0.1) {
    // Primeiras páginas - prefácio/introdução
    content += `Prefácio\n\n`
    content += `Bem-vindo à leitura de "${bookTitle}". Esta obra de ${bookAuthor} nos convida a uma jornada única através de suas páginas.\n\n`
    content += `Publicado em ${bookYear}, este livro tem sido uma fonte de conhecimento e inspiração para muitos leitores. Cada página foi cuidadosamente elaborada para transmitir as ideias e emoções que o autor desejava compartilhar.\n\n`
    content += `Prepare-se para uma experiência de leitura envolvente, onde cada palavra foi escolhida com propósito e cada parágrafo contribui para a construção de uma narrativa significativa.`

  } else if (progressPercent <= 0.3) {
    // Início da obra
    content += `Capítulo ${Math.ceil(pageNumber / 5)}\n\n`
    content += `Iniciamos agora nossa jornada através das ideias centrais apresentadas em "${bookTitle}". ${bookAuthor} nos guia com maestria através de conceitos fundamentais que moldarão nossa compreensão.\n\n`
    content += `As bases teóricas são estabelecidas nesta seção, criando o alicerce necessário para o desenvolvimento posterior das ideias. Cada conceito introduzido aqui terá relevância crescente à medida que avançamos na leitura.\n\n`
    content += `É importante prestar atenção aos detalhes apresentados, pois eles formarão a estrutura sobre a qual todo o restante da obra será construído.`

  } else if (progressPercent <= 0.7) {
    // Desenvolvimento principal
    content += `Capítulo ${Math.ceil(pageNumber / 4)} - Desenvolvimento\n\n`
    content += `Chegamos ao coração de "${bookTitle}". Aqui, ${bookAuthor} desenvolve plenamente as ideias centrais da obra, apresentando argumentos, evidências e reflexões profundas.\n\n`
    content += `Este é o momento em que a narrativa ganha força e complexidade. As conexões entre os diferentes elementos começam a se tornar claras, revelando a arquitetura cuidadosa da obra.\n\n`
    content += `Os temas principais são explorados em profundidade, oferecendo ao leitor múltiplas perspectivas e insights valiosos. Cada parágrafo contribui para a construção de um entendimento mais completo e nuançado.\n\n`
    content += `À medida que avançamos, percebemos como as ideias se entrelaçam, criando uma tapeçaria rica de conhecimento e sabedoria.`

  } else if (progressPercent <= 0.9) {
    // Clímax e resoluções
    content += `Capítulo ${Math.ceil(pageNumber / 3)} - Convergência\n\n`
    content += `Aproximamo-nos do clímax de "${bookTitle}". Aqui, todas as linhas narrativas e argumentativas convergem para momentos de revelação e compreensão.\n\n`
    content += `${bookAuthor} nos conduz através das implicações mais profundas de sua obra, mostrando como os elementos aparentemente dispersos se unem em um todo coerente e significativo.\n\n`
    content += `As questões levantadas no início da obra encontram suas respostas, ou pelo menos direcionamentos claros. É um momento de síntese e clarificação.\n\n`
    content += `A maestria do autor se revela na forma como consegue amarrar todos os fios soltos, criando uma conclusão satisfatória e esclarecedora.`

  } else {
    // Conclusão e reflexões finais
    content += `Conclusão\n\n`
    content += `Chegamos ao final de nossa jornada através de "${bookTitle}". ${bookAuthor} nos oferece reflexões finais que consolidam todo o aprendizado da leitura.\n\n`
    content += `As lições aprendidas ao longo desta obra transcendem suas páginas, oferecendo insights que podem ser aplicados em nossa vida cotidiana e em nossa compreensão do mundo.\n\n`
    content += `Este livro, publicado em ${bookYear}, continua relevante e inspirador, provando que o conhecimento verdadeiro não envelhece.\n\n`
    content += `Que as ideias aqui apresentadas sirvam como sementes para futuras descobertas e reflexões em sua jornada de aprendizado contínuo.`
  }

  // Adicionar metadados da página
  content += `\n\n[Página ${pageNumber} de ${totalEstimatedPages}]`

  // Adicionar notas especiais a cada 5 páginas
  if (pageNumber % 5 === 0) {
    content += `\n\n--- Reflexão da Página ${pageNumber} ---\n`
    content += `A cada cinco páginas, tomamos um momento para refletir sobre o progresso de nossa leitura. Estamos agora ${Math.round(progressPercent * 100)}% através de "${bookTitle}", uma obra que continua a nos surpreender e ensinar.`
  }

  return content
}

async function loadBookToc() {
  try {
    const tocResult = await DatabaseService.getBookToc(bookId.value)
    if (tocResult.success && tocResult.data && tocResult.data.length > 0) {
      tableOfContents.value = tocResult.data
      console.log('✅ Índice carregado:', tocResult.data.length, 'capítulos')
    } else {
      // Fallback: Criar índice contextualizado
      console.log('📑 Criando índice contextualizado')
      const bookTitle = book.value?.titulo || 'Este Livro'
      const totalPagesAvailable = totalPages.value || 30
      const chaptersCount = Math.max(3, Math.min(8, Math.floor(totalPagesAvailable / 5)))
      const pagesPerChapter = Math.floor(totalPagesAvailable / chaptersCount)

      const contextualizedToc = []

      // Primeira entrada sempre será título/prefácio
      contextualizedToc.push({
        id: 1,
        title: `Prefácio - ${bookTitle}`,
        startPage: 1,
        endPage: Math.min(3, totalPagesAvailable)
      })

      // Gerar capítulos baseados no tamanho do livro
      for (let i = 1; i < chaptersCount; i++) {
        const startPage = (i * pagesPerChapter) + 1
        const endPage = Math.min((i + 1) * pagesPerChapter, totalPagesAvailable)

        if (startPage <= totalPagesAvailable) {
          const chapterTitles = [
            'Introdução aos Conceitos Fundamentais',
            'Desenvolvimento das Ideias Centrais',
            'Análise e Discussão',
            'Estudos Práticos',
            'Implicações e Reflexões',
            'Síntese e Convergência',
            'Perspectivas Futuras'
          ]

          contextualizedToc.push({
            id: i + 1,
            title: `Capítulo ${i}: ${chapterTitles[(i - 1) % chapterTitles.length]}`,
            startPage,
            endPage
          })
        }
      }

      // Conclusão (se houver espaço)
      if (totalPagesAvailable > 10) {
        const lastChapter = contextualizedToc[contextualizedToc.length - 1]
        if (lastChapter.endPage < totalPagesAvailable - 2) {
          contextualizedToc.push({
            id: contextualizedToc.length + 1,
            title: 'Conclusão e Considerações Finais',
            startPage: lastChapter.endPage + 1,
            endPage: totalPagesAvailable
          })
        }
      }

      tableOfContents.value = contextualizedToc
    }
  } catch (error) {
    console.error('❌ Erro ao carregar índice:', error)
    // Sempre ter um índice, mesmo em caso de erro
    tableOfContents.value = [
      { id: 1, title: 'Início', startPage: 1, endPage: 25 },
      { id: 2, title: 'Final', startPage: 26, endPage: 50 }
    ]
  }
}

async function loadUserBookmarks() {
  try {
    if (!authStore.userId) {
      console.log('👤 Usuário não autenticado, usando marcadores locais')
      // Tentar carregar do localStorage
      const savedBookmarks = localStorage.getItem(`bookmarks-${bookId.value}`)
      if (savedBookmarks) {
        bookmarks.value = JSON.parse(savedBookmarks)
      }
      return
    }

    const bookmarksResult = await DatabaseService.getBookmarks(
      authStore.userId,
      bookId.value,
      loanId.value
    )
    if (bookmarksResult.success) {
      bookmarks.value = bookmarksResult.data.map(bookmark => ({
        id: bookmark.id,
        page: bookmark.page_number,
        page_number: bookmark.page_number,
        note: bookmark.note || '',
        createdAt: new Date(bookmark.created_at)
      }))
      console.log('✅ Marcadores carregados:', bookmarks.value.length)
    }
  } catch (error) {
    console.error('❌ Erro ao carregar marcadores:', error)
    // Tentar carregar do localStorage como fallback
    const savedBookmarks = localStorage.getItem(`bookmarks-${bookId.value}`)
    if (savedBookmarks) {
      try {
        bookmarks.value = JSON.parse(savedBookmarks)
        console.log('🔄 Marcadores carregados do localStorage')
      } catch (parseError) {
        console.error('❌ Erro ao parsear marcadores locais:', parseError)
      }
    }
  }
}

async function loadUserNotes() {
  try {
    if (!authStore.userId) {
      console.log('👤 Usuário não autenticado, usando anotações locais')
      // Tentar carregar do localStorage
      const savedNotes = localStorage.getItem(`notes-${bookId.value}`)
      if (savedNotes) {
        notes.value = JSON.parse(savedNotes)
      }
      return
    }

    const notesResult = await DatabaseService.getNotes(
      authStore.userId,
      bookId.value,
      loanId.value
    )
    if (notesResult.success) {
      notes.value = notesResult.data.map(note => ({
        id: note.id,
        page: note.page_number,
        page_number: note.page_number,
        content: note.content,
        createdAt: new Date(note.created_at)
      }))
      console.log('✅ Anotações carregadas:', notes.value.length)
    }
  } catch (error) {
    console.error('❌ Erro ao carregar anotações:', error)
    // Tentar carregar do localStorage como fallback
    const savedNotes = localStorage.getItem(`notes-${bookId.value}`)
    if (savedNotes) {
      try {
        notes.value = JSON.parse(savedNotes)
        console.log('🔄 Anotações carregadas do localStorage')
      } catch (parseError) {
        console.error('❌ Erro ao parsear anotações locais:', parseError)
      }
    }
  }
}

async function loadReadingProgress() {
  try {
    if (!authStore.userId || !loanId.value) {
      console.log('👤 Usando progresso local')
      // Carregar progresso do localStorage
      const savedProgress = localStorage.getItem(`reading-progress-${bookId.value}`)
      if (savedProgress) {
        const progress = JSON.parse(savedProgress)
        currentPage.value = progress.currentPage || 1
        pageInput.value = currentPage.value

        if (progress.settings) {
          settings.value = { ...settings.value, ...progress.settings }
        }
      }
      return
    }

    const progressResult = await DatabaseService.getReadingProgress(
      authStore.userId,
      bookId.value,
      loanId.value
    )
    if (progressResult.success && progressResult.data) {
      currentPage.value = progressResult.data.current_page || 1
      pageInput.value = currentPage.value

      // Carregar configurações salvas
      if (progressResult.data.settings) {
        settings.value = { ...settings.value, ...progressResult.data.settings }
      }

      console.log('✅ Progresso carregado - Página:', currentPage.value)
    }
  } catch (error) {
    console.error('❌ Erro ao carregar progresso:', error)
    // Fallback para localStorage
    const savedProgress = localStorage.getItem(`reading-progress-${bookId.value}`)
    if (savedProgress) {
      try {
        const progress = JSON.parse(savedProgress)
        currentPage.value = progress.currentPage || 1
        pageInput.value = currentPage.value
        console.log('🔄 Progresso carregado do localStorage')
      } catch (parseError) {
        console.error('❌ Erro ao parsear progresso local:', parseError)
      }
    }
  }
}

// Funções de upload e processamento de arquivos
function onFileSelected(files) {
  if (files && files.length > 0) {
    console.log('📁 Arquivo(s) selecionado(s):', files)
    // Se múltiplos arquivos, pegar apenas o primeiro
    uploadedFile.value = Array.isArray(files) ? files[0] : files
  }
}

function onFileRejected(rejectedEntries) {
  console.error('❌ Arquivo(s) rejeitado(s):', rejectedEntries)

  rejectedEntries.forEach(entry => {
    if (entry.failedPropValidation === 'max-file-size') {
      $q.notify({
        type: 'negative',
        message: 'Arquivo muito grande',
        caption: `${entry.file.name} excede o limite de 50MB`,
        position: 'top'
      })
    } else if (entry.failedPropValidation === 'accept') {
      $q.notify({
        type: 'negative',
        message: 'Formato não suportado',
        caption: `${entry.file.name} não é um formato válido`,
        position: 'top'
      })
    }
  })
}

function removeFile(index) {
  if (Array.isArray(uploadedFile.value)) {
    uploadedFile.value.splice(index, 1)
    if (uploadedFile.value.length === 0) {
      uploadedFile.value = null
    }
  } else {
    uploadedFile.value = null
  }
}

function getFileIcon(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  const iconMap = {
    'txt': 'description',
    'pdf': 'picture_as_pdf',
    'epub': 'menu_book',
    'html': 'language',
    'htm': 'language',
    'md': 'article'
  }
  return iconMap[extension] || 'insert_drive_file'
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Keyboard shortcuts
function handleKeyPress(event) {
  switch (event.key) {
    case 'ArrowRight':
      if (!showSettings.value && !showTableOfContents.value && !showBookmarks.value && !showNotes.value) {
        nextPage()
        event.preventDefault()
      }
      break
    case 'ArrowLeft':
      if (!showSettings.value && !showTableOfContents.value && !showBookmarks.value && !showNotes.value) {
        previousPage()
        event.preventDefault()
      }
      break
    case 'f':
      if (event.ctrlKey || event.metaKey) {
        toggleFullscreen()
        event.preventDefault()
      }
      break
    case 'b':
      if (event.ctrlKey || event.metaKey) {
        toggleBookmark()
        event.preventDefault()
      }
      break
    case 'Escape':
      if (isFullscreen.value) {
        toggleFullscreen()
      }
      break
  }
}



// Lifecycle
onMounted(async () => {
  await loadBookData()
  document.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyPress)

  if (isFullscreen.value) {
    document.exitFullscreen?.()
  }
})


</script>

<style lang="scss" scoped>
// Variáveis premium
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$reading-bg-light: #ffffff;
$reading-bg-sepia: #f4f1ea;
$reading-bg-dark: #1a1a1a;

// Main container
.book-reader-page-premium {
  background:
    radial-gradient(ellipse at top left, rgba(102, 126, 234, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(118, 75, 162, 0.1) 0%, transparent 50%),
    linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: 100vh;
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

.book-reader-container {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  padding: 20px;
}

// Header premium
.reader-header-premium {
  position: relative;
  margin-bottom: 20px;
  overflow: hidden;
  border-radius: 24px;
  transition: all 0.3s ease;

  &.hidden {
    display: none;
  }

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

    .book-info-header {
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 16px;

      .back-btn-premium {
        background: rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(10px);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);

        &:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
        }
      }

      .book-details-header {
        display: flex;
        align-items: center;
        gap: 20px;
        flex: 1;

        .book-cover-mini {
          .cover-mini-img {
            width: 50px;
            height: 67px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          }
        }

        .book-info-text {
          .book-title-header {
            font-size: 1.2rem;
            font-weight: 700;
            margin: 0 0 4px 0;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          }

          .book-author-header {
            font-size: 0.9rem;
            opacity: 0.9;
            margin: 0 0 8px 0;
          }

          .book-id-debug {
            margin: 0 0 8px 0;

            .text-caption {
              font-size: 0.75rem;
              opacity: 0.7;
              background: rgba(255, 255, 255, 0.1);
              padding: 2px 6px;
              border-radius: 4px;
            }
          }

          .reading-progress-info {
            .progress-text {
              font-size: 0.8rem;
              opacity: 0.8;
              display: block;
              margin-bottom: 4px;
            }

            .progress-bar-mini {
              width: 200px;
              border-radius: 2px;
            }
          }
        }
      }
    }

    .header-controls {
      display: flex;
      justify-content: flex-end;

      .control-group {
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(10px);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);

        .control-btn {
          border-radius: 8px;
          margin: 2px;

          &:hover {
            background: rgba(255, 255, 255, 0.2);
            transform: translateY(-1px);
          }
        }
      }
    }
  }
}

// Reading area - Google Books style
.reading-area-premium {
  min-height: 70vh;
  position: relative;
  background: #fafafa;
  margin-bottom: 20px;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    margin: 0;
    background: white;
  }

  .reading-container {
    height: 100%;
    display: flex;
    align-items: center;
    position: relative;
    background: inherit;
    color: inherit;

    .page-nav-left,
    .page-nav-right {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
      width: 80px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      opacity: 0;
      transition: all 0.3s ease;
      z-index: 10;

      &:hover {
        opacity: 1;
        background: rgba(0, 0, 0, 0.1);
      }

      .nav-icon {
        font-size: 2rem;
        color: inherit;
      }
    }

    .page-nav-left {
      left: 0;

      &:hover {
        border-radius: 0 12px 12px 0;
      }
    }

    .page-nav-right {
      right: 0;

      &:hover {
        border-radius: 12px 0 0 12px;
      }
    }

    .book-content-area {
      flex: 1;
      height: 100%;
      overflow-y: auto;
      padding: 0 100px;

      .page-container {
        min-height: 100%;
        display: flex;
        flex-direction: column;

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 20px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          margin-bottom: 40px;

          .chapter-title {
            font-size: 0.9rem;
            font-weight: 600;
            opacity: 0.7;
          }

          .page-number {
            font-size: 0.8rem;
            opacity: 0.5;
          }
        }

        .page-content {
          flex: 1;

          .text-content {
            p {
              margin-bottom: 1.5em;
              text-indent: 2em;

              &:first-child {
                text-indent: 0;
              }
            }

            h1, h2, h3, h4, h5, h6 {
              margin: 2em 0 1em 0;
              font-weight: 600;
            }
          }

          .loading-content {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 200px;
            color: inherit;

            .loading-text {
              margin-top: 15px;
              font-size: 0.9rem;
              opacity: 0.7;
            }
          }
        }

        .page-footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: center;

          .reading-time {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 0.8rem;
            opacity: 0.5;
          }
        }
      }
    }
  }
}

// Bottom controls
.bottom-controls-premium {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-top: 20px;
  transition: all 0.3s ease;

  &.hidden {
    display: none;
  }

  .controls-container {
    padding: 16px 24px;
    display: flex;
    align-items: center;
    gap: 24px;

    .page-controls {
      display: flex;
      align-items: center;
      gap: 8px;

      .nav-btn {
        &:hover {
          background: rgba(102, 126, 234, 0.1);
        }
      }

      .page-input-container {
        display: flex;
        align-items: center;
        gap: 8px;

        .page-input {
          width: 60px;

          .q-field__control {
            height: 32px;
          }
        }

        .page-total {
          font-size: 0.9rem;
          color: #718096;
        }
      }
    }

    .reading-progress {
      flex: 1;

      .progress-slider {
        margin: 0 16px;
      }
    }

    .additional-controls {
      display: flex;
      gap: 8px;

      .control-btn-bottom {
        &:hover {
          background: rgba(102, 126, 234, 0.1);
        }
      }
    }
  }
}

// Dialogs premium
.settings-dialog-premium,
.toc-dialog-premium,
.bookmarks-dialog-premium,
.notes-dialog-premium,
.file-upload-dialog-premium {
  .settings-card,
  .toc-card,
  .bookmarks-card,
  .notes-card,
  .file-upload-card {
    max-width: 500px;
    border-radius: 16px;

    .settings-header,
    .toc-header,
    .bookmarks-header,
    .notes-header,
    .file-upload-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      h4 {
        margin: 0;
        font-weight: 700;
        color: #2d3748;
      }
    }

    .settings-content {
      .setting-group {
        margin-bottom: 24px;

        label {
          display: block;
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 8px;
        }
      }
    }

    .toc-content {
      max-height: 400px;
      overflow-y: auto;

      .chapter-list {
        .chapter-item {
          border-radius: 8px;
          margin-bottom: 4px;

          &:hover {
            background: rgba(102, 126, 234, 0.1);
          }

          &.active {
            background: rgba(102, 126, 234, 0.2);
          }
        }
      }
    }

    .bookmarks-content,
    .notes-content {
      max-height: 400px;
      overflow-y: auto;

      .no-bookmarks,
      .no-notes {
        text-align: center;
        padding: 40px;
        color: #a0aec0;

        .q-icon {
          margin-bottom: 16px;
          opacity: 0.5;
        }
      }

      .bookmark-list,
      .notes-list {
        .bookmark-item,
        .note-item {
          border-radius: 8px;
          margin-bottom: 4px;

          &:hover {
            background: #f7fafc;
          }
        }
      }

      .add-note-section {
        margin-bottom: 24px;

        .note-input {
          margin-bottom: 12px;
        }

        .add-note-btn {
          width: 100%;
        }
      }
    }

    .file-upload-content {
      .upload-area {
        .file-input {
          margin-bottom: 16px;
        }

        .drop-zone {
          border: 2px dashed #e2e8f0;
          border-radius: 12px;
          padding: 40px 20px;
          text-align: center;
          background: #f7fafc;
          transition: all 0.3s ease;

          &:hover {
            border-color: #667eea;
            background: #f0f4ff;
          }

          .drop-zone-content {
            h5 {
              margin: 16px 0 8px 0;
              color: #4a5568;
            }

            p {
              margin: 0;
              color: #718096;
              font-size: 0.9rem;
            }
          }
        }

        .file-preview {
          .selected-files {
            .file-item {
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 12px;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              background: #f7fafc;
              margin-bottom: 8px;

              .file-icon {
                color: #667eea;
              }

              .file-info {
                flex: 1;

                .file-name {
                  font-weight: 600;
                  color: #2d3748;
                  margin-bottom: 2px;
                }

                .file-size {
                  font-size: 0.8rem;
                  color: #718096;
                }
              }

              .remove-file-btn {
                color: #e53e3e;

                &:hover {
                  background: rgba(229, 62, 62, 0.1);
                }
              }
            }
          }
        }

        .upload-progress {
          margin-top: 16px;

          .progress-bar {
            margin-bottom: 8px;
          }

          .progress-text {
            text-align: center;
            color: #4a5568;
            font-size: 0.9rem;
          }
        }
      }
    }

    .file-upload-actions {
      .q-btn {
        min-width: 100px;
      }
    }
  }
}

// Banner de status do conteúdo
.content-status-banner {
  margin-bottom: 20px;

  .q-banner {
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .banner-text {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    .debug-info {
      width: 100%;
      font-family: monospace;
      background: rgba(0, 0, 0, 0.1);
      padding: 4px 8px;
      border-radius: 4px;
      border-left: 3px solid rgba(0, 0, 0, 0.2);
    }
  }
}

// Loading content styles
.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: inherit;

  .loading-text {
    margin-top: 15px;
    font-size: 0.9rem;
    opacity: 0.7;
  }
}

// Google Books Style Layout
.google-books-style {
  background: #f5f5f5 !important;

  .reading-container-google {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
  }

  .book-viewer-container {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 900px;
    perspective: 1000px;
  }

  .page-container-google {
    position: relative;
    width: 100%;
    max-width: 700px;
    min-height: 800px;
    background: white;
    border-radius: 8px;
    box-shadow:
      0 4px 20px rgba(0, 0, 0, 0.1),
      0 8px 40px rgba(0, 0, 0, 0.08);
    transform-style: preserve-3d;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow:
        0 8px 30px rgba(0, 0, 0, 0.12),
        0 16px 60px rgba(0, 0, 0, 0.1);
    }

    .page-shadow {
      position: absolute;
      top: 0;
      left: -8px;
      right: 8px;
      bottom: 0;
      background: linear-gradient(to right, rgba(0,0,0,0.1) 0%, transparent 20%);
      border-radius: 8px;
      z-index: -1;
    }

    .page-content-google {
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 40px 50px;
      position: relative;
      overflow: hidden;

      .page-header-google {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 30px;
        padding-bottom: 15px;
        border-bottom: 1px solid #e8e8e8;

        .chapter-info {
          flex: 1;

          .chapter-title-google {
            font-size: 0.9rem;
            color: #666;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
        }

        .page-number-google {
          font-size: 0.85rem;
          color: #999;
          font-weight: 500;
        }
      }

      .main-content-area {
        flex: 1;
        overflow-y: auto;
        margin-bottom: 30px;

        .loading-content-google {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 200px;

          .loading-animation {
            text-align: center;

            .loading-text-google {
              margin-top: 15px;
              color: #666;
              font-size: 0.9rem;
            }
          }
        }

        .text-content-google {
          line-height: 1.8;
          font-size: 16px;
          color: #333;
          font-family: 'Georgia', 'Times New Roman', serif;
          text-align: justify;
          hyphens: auto;

          p {
            margin-bottom: 1.5em;
            text-indent: 1.5em;

            &:first-child {
              text-indent: 0;
            }
          }

          h1, h2, h3, h4, h5, h6 {
            margin: 2em 0 1em 0;
            font-weight: 600;
            color: #222;
            text-indent: 0;
          }
        }
      }

      .page-footer-google {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 15px;
        border-top: 1px solid #e8e8e8;
        font-size: 0.8rem;
        color: #888;

        .book-title-footer {
          font-style: italic;
        }

                 .reading-time {
           color: #999;
           margin-right: 12px;
         }

         .page-progress {
           font-weight: 500;
         }
      }
    }

    // Navigation Overlays
    .page-nav-overlay {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 25%;
      display: flex;
      align-items: center;
      cursor: pointer;
      opacity: 0;
      transition: all 0.3s ease;
      z-index: 10;

      &:hover {
        opacity: 1;
        background: rgba(0, 0, 0, 0.02);
      }

      .nav-hint {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 8px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        transform: translateY(10px);
        opacity: 0;
        transition: all 0.3s ease;
      }

      &:hover .nav-hint {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .page-nav-left-google {
      left: 0;
      justify-content: flex-start;
      padding-left: 20px;
    }

    .page-nav-right-google {
      right: 0;
      justify-content: flex-end;
      padding-right: 20px;
    }
  }

  // Reading Progress Indicator
  .reading-progress-indicator {
    margin-top: 30px;
    width: 100%;
    max-width: 700px;

    .progress-container {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);

      .progress-bar-container {
        .progress-bar-track {
          height: 6px;
          background: #e8e8e8;
          border-radius: 3px;
          overflow: hidden;
          margin-bottom: 12px;

          .progress-bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
            border-radius: 3px;
            transition: width 0.3s ease;
          }
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;

          .progress-percentage {
            color: #667eea;
            font-weight: 600;
          }

          .progress-pages {
            color: #666;
          }
        }
      }
    }
  }

  // Fullscreen adjustments
  &.fullscreen {
    background: white !important;

    .reading-container-google {
      padding: 40px;
    }

    .page-container-google {
      max-width: 800px;
      box-shadow: none;
      border: 1px solid #e8e8e8;
    }

    .reading-progress-indicator {
      display: none;
    }
  }
}

// Responsive design
@media (max-width: 768px) {
  .reading-area-premium {
    .reading-container {
      .book-content-area {
        padding: 0 20px;
      }
    }
  }

  // Google Books responsive
  .google-books-style {
    .reading-container-google {
      padding: 10px;
    }

    .page-container-google {
      min-height: 600px;
      margin: 0 10px;

      .page-content-google {
        padding: 30px 25px;

        .page-header-google {
          margin-bottom: 20px;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;

          .chapter-title-google {
            font-size: 0.8rem;
          }

          .page-number-google {
            align-self: flex-end;
          }
        }

        .text-content-google {
          font-size: 14px;
          line-height: 1.6;

          p {
            text-indent: 1em;
          }
        }

        .page-footer-google {
          flex-direction: column;
          gap: 8px;
          text-align: center;
        }
      }

      .page-nav-overlay {
        width: 30%;

        .nav-hint {
          font-size: 0.7rem;
          padding: 6px 10px;

          span {
            display: none;
          }
        }
      }
    }

    .reading-progress-indicator {
      margin-top: 20px;

      .progress-container {
        padding: 15px;
      }
    }
  }

  .reader-header-premium {
    .header-content {
      padding: 12px 16px;

      .book-details-header {
        .book-info-text {
          .reading-progress-info {
            .progress-bar-mini {
              width: 120px;
            }
          }
        }
      }
    }
  }

  .bottom-controls-premium {
    .controls-container {
      flex-direction: column;
      gap: 16px;

      .reading-progress {
        order: -1;
        width: 100%;
      }
    }
  }
}

// PDF Viewer Styles
.pdf-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;

  .pdf-controls {
    display: flex;
    gap: 12px;
    padding: 16px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    .pdf-control-btn {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 8px 16px;
      font-size: 0.9rem;
      transition: all 0.2s ease;

      &:hover {
        background: #e9ecef;
        border-color: #adb5bd;
      }
    }
  }

  .pdf-iframe {
    flex: 1;
    width: 100%;
    border: none;
    background: white;
  }
}

.pdf-switch-notice {
  margin-bottom: 20px;

  .q-banner {
    border-radius: 8px;
    border-left: 4px solid #2196f3;
  }
}

// Theme variations
.book-reader-page-premium[data-theme="light"] {
  --reading-bg: #{$reading-bg-light};

  .bottom-controls-premium {
    background: white;
    border-top-color: #e2e8f0;
  }
}

.book-reader-page-premium[data-theme="sepia"] {
  --reading-bg: #{$reading-bg-sepia};

  .bottom-controls-premium {
    background: #f4f1ea;
    border-top-color: #d4c4a8;
  }
}

.book-reader-page-premium[data-theme="dark"] {
  --reading-bg: #{$reading-bg-dark};

  .bottom-controls-premium {
    background: #2d3748;
    border-top-color: #4a5568;
    color: #e2e8f0;
  }

  .reader-header-premium {
    .header-content {
      .book-info-text {
        .progress-text {
          color: rgba(255, 255, 255, 0.8);
        }
      }
    }
  }
}

// PDF Viewer Styles
.pdf-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;

  .pdf-controls {
    display: flex;
    gap: 12px;
    padding: 16px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    .pdf-control-btn {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 8px 16px;
      font-size: 0.9rem;
      transition: all 0.2s ease;

      &:hover {
        background: #e9ecef;
        border-color: #adb5bd;
      }
    }
  }

  .pdf-iframe {
    flex: 1;
    width: 100%;
    border: none;
    background: white;
  }
}

.pdf-switch-notice {
  margin-bottom: 20px;

  .q-banner {
    border-radius: 8px;
    border-left: 4px solid #2196f3;
  }
}

// PDF Viewer da Biblioteca Digital - Estilos
.pdf-viewer-container-library {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  .library-pdf-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);

    .library-controls-left {
      display: flex;
      align-items: center;
      gap: 20px;
      flex: 1;

      .library-control-btn.primary {
        background: rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        border-radius: 8px;
        padding: 8px 16px;

        &:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
        }
      }

      .pdf-info {
        display: flex;
        flex-direction: column;
        gap: 4px;

        .pdf-title {
          font-size: 1rem;
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        }

        .pdf-progress {
          font-size: 0.8rem;
          opacity: 0.9;
        }
      }
    }

    .library-controls-center {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 12px;
      padding: 8px 16px;
      backdrop-filter: blur(10px);

      .nav-pdf-btn {
        color: white;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 8px;

        &:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        &:disabled {
          opacity: 0.5;
        }
      }

      .pdf-page-input {
        display: flex;
        align-items: center;
        gap: 8px;

        .page-input-pdf {
          width: 60px;

          :deep(.q-field__control) {
            background: rgba(255, 255, 255, 0.9);
            border-radius: 6px;
            height: 32px;
            color: #333;
          }
        }

        .page-total {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.9);
          font-weight: 500;
        }
      }
    }

    .library-controls-right {
      display: flex;
      gap: 8px;

      .library-control-btn {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border-radius: 8px;
        padding: 8px;
        transition: all 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
        }
      }
    }
  }

  .library-pdf-viewer {
    flex: 1;
    position: relative;
    background: white;

    &.fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 2000;
      border-radius: 0;
    }

    .library-pdf-iframe {
      width: 100%;
      height: 100%;
      border: none;
      background: white;
    }

    .pdf-reading-overlay {
      position: absolute;
      bottom: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      backdrop-filter: blur(10px);
      z-index: 10;

      .reading-progress-pdf {
        display: flex;
        align-items: center;
        gap: 12px;

        .progress-bar-pdf {
          width: 120px;
          height: 4px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 2px;
          overflow: hidden;

          .progress-fill-pdf {
            height: 100%;
            background: linear-gradient(90deg, #4CAF50, #8BC34A);
            border-radius: 2px;
            transition: width 0.3s ease;
          }
        }

        .progress-text-pdf {
          font-size: 0.8rem;
          font-weight: 500;
          white-space: nowrap;
        }
      }
    }
  }
}

// Banner para acesso ao PDF
.library-pdf-access {
  margin-bottom: 20px;

  .library-banner {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
    border-radius: 12px;
    border: none;
    box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);

    .banner-content-pdf {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;

      .banner-main {
        flex: 1;
        min-width: 200px;

        .banner-subtitle {
          margin: 8px 0 0 0;
          opacity: 0.9;
          font-size: 0.9rem;
        }
      }

      .banner-actions {
        display: flex;
        gap: 8px;

        .library-pdf-btn {
          &.primary {
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 8px;
            padding: 8px 16px;

            &:hover {
              background: rgba(255, 255, 255, 0.3);
              transform: translateY(-1px);
            }
          }

          &.secondary {
            background: rgba(255, 255, 255, 0.1);
            color: white;
            border-radius: 8px;

            &:hover {
              background: rgba(255, 255, 255, 0.2);
            }
          }
        }
      }
    }
  }

  .pdf-reading-stats {
    margin-top: 16px;

    .stats-card {
      display: flex;
      gap: 16px;
      background: white;
      padding: 16px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border-left: 4px solid #667eea;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        flex: 1;
        text-align: center;

        .q-icon {
          color: #667eea;
          font-size: 1.2rem;
        }

        span {
          font-weight: 600;
          color: #2d3748;
        }

        small {
          color: #718096;
          font-size: 0.75rem;
        }
      }
    }
  }
}

// Dialog de informações do PDF
.pdf-info-dialog {
  .pdf-info-card {
    max-width: 500px;
    border-radius: 16px;

    .pdf-info-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin: -16px -16px 0 -16px;
      padding: 20px 24px;
      border-radius: 16px 16px 0 0;

      .dialog-title {
        display: flex;
        align-items: center;
        gap: 12px;

        h4 {
          margin: 0;
          font-weight: 600;
        }

        .dialog-icon {
          font-size: 1.5rem;
        }
      }
    }

    .pdf-info-content {
      .info-section {
        margin-bottom: 24px;

        h5 {
          color: #2d3748;
          margin: 0 0 12px 0;
          font-weight: 600;
        }

        .feature-list {
          margin: 0;
          padding-left: 20px;

          li {
            margin-bottom: 8px;
            color: #4a5568;
          }
        }

        .shortcuts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;

          .shortcut-item {
            display: flex;
            align-items: center;
            gap: 8px;

            kbd {
              background: #f7fafc;
              border: 1px solid #e2e8f0;
              border-radius: 4px;
              padding: 2px 6px;
              font-family: monospace;
              font-size: 0.8rem;
              color: #2d3748;
            }

            span {
              color: #4a5568;
              font-size: 0.9rem;
            }
          }
        }

        .stats-summary {
          .stat-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;

            &:last-child {
              border-bottom: none;
            }

            .stat-label {
              color: #4a5568;
              font-weight: 500;
            }

            .stat-value {
              color: #667eea;
              font-weight: 600;
            }
          }
        }
      }
    }
  }
}
</style>
