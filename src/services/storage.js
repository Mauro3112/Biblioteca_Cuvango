import { supabase } from 'src/boot/supabase'

class StorageService {
  // ===============================
  // UPLOAD DE CAPAS
  // ===============================

  static async uploadBookCover(file, bookId) {
    try {
      // Gerar nome único para o arquivo
      const timestamp = Date.now()
      const fileName = `cover-${bookId}-${timestamp}.${file.name.split('.').pop()}`
      const filePath = `covers/${fileName}`

      // Upload do arquivo
      const { error } = await supabase.storage
        .from('book-files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) throw error

      // Obter URL pública
      const { data: publicUrl } = supabase.storage
        .from('book-files')
        .getPublicUrl(filePath)

      return {
        success: true,
        data: {
          path: filePath,
          url: publicUrl.publicUrl,
          fileName: fileName
        }
      }
    } catch (error) {
      console.error('Erro ao fazer upload da capa:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // UPLOAD DE ARQUIVOS DE LIVROS
  // ===============================

  static async uploadBookFile(file, bookId) {
    try {
      // Validar tipo de arquivo
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Tipo de arquivo não suportado. Use PDF, DOC ou DOCX.')
      }

      // Gerar nome único para o arquivo
      const timestamp = Date.now()
      const extension = file.name.split('.').pop()
      const fileName = `book-${bookId}-${timestamp}.${extension}`
      const filePath = `books/${fileName}`

      // Upload do arquivo
      const { error } = await supabase.storage
        .from('book-files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) throw error

      // Processar arquivo baseado no tipo
      let pages = []
      if (file.type === 'application/pdf') {
        pages = await this.processPDFFile(file)
      } else {
        pages = await this.processDocFile(file)
      }

      return {
        success: true,
        data: {
          path: filePath,
          fileName: fileName,
          fileType: file.type,
          fileSize: file.size,
          pages: pages,
          totalPages: pages.length
        }
      }
    } catch (error) {
      console.error('Erro ao fazer upload do livro:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // PROCESSAMENTO DE PDF
  // ===============================

  static async processPDFFile(file) {
    console.log(`🔄 Iniciando processamento PDF: ${file.name}`)
    console.log(`📊 Tamanho do arquivo: ${this.formatFileSize(file.size)}`)

    // TEMPORARIAMENTE DESABILITADO: PDF.js está causando erros de compatibilidade
    console.log(`⚠️ PDF.js temporariamente desabilitado devido a erros de compatibilidade`)
    console.log(`🔄 Usando páginas de fallback para manter funcionalidade`)

    // Estimar número de páginas baseado no tamanho do arquivo
        const estimatedPages = Math.max(10, Math.min(50, Math.floor(file.size / 8000)))
    console.log(`📄 Páginas estimadas: ${estimatedPages} (baseado no tamanho do arquivo)`)

    return this.generatePDFFallbackPages(estimatedPages, file.name, 'pdf-js-disabled')
  }

    static async tryPDFProcessing() {
    console.log(`🚀 PDF.js DESABILITADO - Retornando fallback`)

    // PDF.js completamente desabilitado para evitar erros de versão
    throw new Error('PDF.js temporariamente desabilitado para evitar erros de compatibilidade')
  }

  // Método auxiliar para testar se o worker PDF.js está funcionando
  static async testPDFWorker(pdfjsLib, file) {
    try {
      // Teste rápido: tentar carregar apenas os metadados do PDF
      const arrayBuffer = await file.arrayBuffer()
      const testLoadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: false,
        verbosity: 0
      })

      // Timeout de 5 segundos para o teste
      const testPdf = await Promise.race([
        testLoadingTask.promise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout no teste do worker')), 5000)
        )
      ])

      // Se chegou até aqui, o worker está funcionando
      console.log(`✅ Worker testado: PDF com ${testPdf.numPages} páginas`)

      // Fazer diagnóstico adicional do PDF
      await this.diagnosePDF(testPdf)

      return true
    } catch (error) {
      console.warn(`❌ Teste do worker falhou:`, error.message)
      throw error
    }
  }

  // Diagnóstico detalhado do PDF para entender por que pode falhar
  static async diagnosePDF(pdf) {
    try {
      console.log(`🔍 Iniciando diagnóstico do PDF...`)

      const totalPages = pdf.numPages
      let textPagesCount = 0
      let imagePagesCount = 0
      let errorPagesCount = 0
      let totalTextLength = 0

      // Testar as primeiras 3 páginas para diagnóstico
      const testPages = Math.min(3, totalPages)

      for (let i = 1; i <= testPages; i++) {
        try {
          const page = await Promise.race([
            pdf.getPage(i),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Timeout diagnóstico')), 3000)
            )
          ])

          const textContent = await Promise.race([
            page.getTextContent(),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Timeout texto diagnóstico')), 3000)
            )
          ])

          const pageText = textContent.items
            .map(item => item.str || '')
            .join('')
            .trim()

          if (pageText && pageText.length > 10) {
            textPagesCount++
            totalTextLength += pageText.length
          } else {
            imagePagesCount++
          }

        } catch (pageError) {
          errorPagesCount++
          console.warn(`⚠️ Erro no diagnóstico da página ${i}:`, pageError.message)
        }
      }

      // Análise dos resultados
      const avgTextPerPage = textPagesCount > 0 ? Math.round(totalTextLength / textPagesCount) : 0

      console.log(`📊 Diagnóstico do PDF concluído:`)
      console.log(`   📄 Total de páginas: ${totalPages}`)
      console.log(`   📝 Páginas testadas: ${testPages}`)
      console.log(`   ✅ Com texto extraível: ${textPagesCount}`)
      console.log(`   🖼️ Sem texto (imagem): ${imagePagesCount}`)
      console.log(`   ❌ Com erro: ${errorPagesCount}`)
      console.log(`   📏 Média de caracteres por página: ${avgTextPerPage}`)

      // Determinar tipo do PDF
      let pdfType = 'unknown'
      if (textPagesCount === 0 && imagePagesCount > 0) {
        pdfType = 'scanned' // PDF escaneado/imagem
        console.log(`🔍 Tipo: PDF escaneado (somente imagens)`)
      } else if (textPagesCount > 0 && avgTextPerPage > 100) {
        pdfType = 'text' // PDF com texto
        console.log(`📝 Tipo: PDF com texto extraível`)
      } else if (textPagesCount > 0 && avgTextPerPage <= 100) {
        pdfType = 'mixed' // PDF misto
        console.log(`🔄 Tipo: PDF misto (pouco texto/imagens)`)
      }

      return {
        totalPages,
        textPagesCount,
        imagePagesCount,
        errorPagesCount,
        avgTextPerPage,
        type: pdfType
      }

    } catch (error) {
      console.error(`❌ Erro no diagnóstico:`, error)
      return {
        totalPages: 0,
        textPagesCount: 0,
        imagePagesCount: 0,
        errorPagesCount: 1,
        avgTextPerPage: 0,
        type: 'error'
      }
    }
  }

    static async trySimplePDFProcessing() {
    console.log(`🔧 PDF.js DESABILITADO - Processamento simplificado cancelado`)

    // PDF.js completamente desabilitado para evitar erros de versão
    throw new Error('PDF.js temporariamente desabilitado para evitar erros de compatibilidade')
  }

  static generatePDFFallbackPages(totalPages, fileName, reason = 'unknown') {
    const fallbackPages = []
    const bookTitle = fileName.replace(/\.[^/.]+$/, '')

    console.log(`🔄 Gerando ${totalPages} páginas de fallback PDF para: ${bookTitle} (motivo: ${reason})`)

    for (let i = 1; i <= totalPages; i++) {
      let content = ''

      if (i === 1) {
        content = `${bookTitle}

📚 LIVRO DIGITAL CARREGADO

Este arquivo PDF foi enviado com sucesso para o sistema, mas o conteúdo não pôde ser extraído automaticamente pelo processador de texto.

🔧 Motivo técnico: ${reason === 'pdf-js-disabled' ? 'PDF.js temporariamente desabilitado para evitar erros de compatibilidade' : reason === 'pdf-processing-failed' ? 'PDF.js não conseguiu processar este arquivo' : 'Erro técnico durante processamento'}

📊 Informações do arquivo:
• Nome: ${fileName}
• Páginas estimadas: ${totalPages}
• Formato: PDF
• Status: Arquivo preservado e disponível

✅ O QUE FUNCIONA:
• Sistema de marcadores e anotações
• Controle de progresso de leitura
• Histórico de empréstimos
• Download do arquivo original

💡 COMO LER O CONTEÚDO REAL:
1. Baixe o arquivo PDF original (botão de download)
2. Abra em um leitor de PDF (Adobe, Preview, etc.)
3. Use as funcionalidades de marcação neste sistema
4. Seu progresso será salvo normalmente

Página ${i} de ${totalPages}`
      } else if (i === 2) {
        content = `🔍 Informações Técnicas e Alternativas

🚨 Por que o processamento falhou?
• PDF com proteção ou criptografia
• Texto como imagem (necessita OCR)
• Fonte ou codificação não padrão
• Arquivo muito complexo para processamento automático
• Limitações do navegador com PDF.js

✨ Funcionalidades que FUNCIONAM normalmente:
• ✅ Marcadores: Marque páginas importantes (Ctrl+B)
• ✅ Anotações: Adicione notas pessoais em qualquer página
• ✅ Progresso: Acompanhe automaticamente onde parou
• ✅ Histórico: Registre tempo de leitura e progresso
• ✅ Configurações: Personalize tema, fonte e layout
• ✅ Download: Acesse o arquivo original a qualquer momento

💻 Compatibilidade com leitores externos:
• Adobe Acrobat Reader (Recomendado)
• Preview (macOS)
• Edge PDF Viewer
• Chrome PDF Viewer
• Firefox PDF.js nativo

🔄 Sistema híbrido: Use este sistema para organização e tracking, e o arquivo original para leitura detalhada.

Página ${i} de ${totalPages}`
      } else if (i === 3) {
        content = `📋 Guia de Uso do Sistema

🎯 Como aproveitar ao máximo mesmo sem extração de texto:

1️⃣ MARCADORES INTELIGENTES
   • Ctrl+B: Adicionar/remover marcador
   • Anote o número da página real do PDF
   • Use as notas para descrever o conteúdo

2️⃣ ANOTAÇÕES DETALHADAS
   • Clique no ícone de nota 📝
   • Descreva o conteúdo da página
   • Adicione citações ou resumos
   • Crie seu próprio índice

3️⃣ PROGRESSO SINCRONIZADO
   • Mude de página conforme lê o PDF original
   • O sistema rastreia automaticamente
   • Estatísticas de tempo são mantidas
   • Retorne sempre onde parou

4️⃣ ORGANIZAÇÃO PESSOAL
   • Use este sistema como caderno digital
   • Mantenha todas as anotações organizadas
   • Acesse seu histórico de leitura
   • Exporte suas notas quando necessário

💡 DICA: Mantenha o PDF original aberto em uma janela e este sistema em outra. Navegue sincronizadamente entre as páginas.

Página ${i} de ${totalPages}`
      } else {
        const progress = Math.round((i / totalPages) * 100)
        const section = i <= Math.floor(totalPages * 0.3) ? 'Início' :
                       i <= Math.floor(totalPages * 0.7) ? 'Meio' : 'Final'

        content = `📖 Página ${i} - Seção: ${section}

Esta página corresponde à página ${i} do arquivo PDF original "${bookTitle}".

📊 Informações da página:
• Número: ${i} de ${totalPages} páginas
• Progresso geral: ${progress}%
• Seção estimada: ${section} do documento
• Tipo: Conteúdo preservado no arquivo original

💡 Para ler o conteúdo desta página:
1. Abra o PDF original na página ${i}
2. Leia o conteúdo no leitor de PDF
3. Use este sistema para fazer anotações
4. Marque como lida aqui se necessário

📝 ESPAÇO PARA SUAS ANOTAÇÕES:
(Use o botão de anotações para adicionar suas notas sobre esta página)

🔗 Arquivo original: Sempre disponível para download
⚡ Sistema híbrido: Funcionalidades de biblioteca + PDF original

Página ${i} de ${totalPages}`
      }

      fallbackPages.push({
        pageNumber: i,
        content: content,
        type: 'pdf-fallback'
      })
    }

    console.log(`✅ Páginas de fallback PDF geradas: ${fallbackPages.length}`)
    return fallbackPages
  }

  // ===============================
  // PROCESSAMENTO DE DOC/DOCX
  // ===============================

  static async processDocFile(file) {
    try {
      console.log(`Processando arquivo DOC/DOCX: ${file.name}`)

      // Para arquivos DOC/DOCX, precisaríamos de bibliotecas específicas como:
      // - mammoth.js para DOCX
      // - Outras libs para DOC legado
      // Por questões de simplicidade e compatibilidade, usamos fallback

      const estimatedPages = Math.max(20, Math.floor(file.size / 2000))
      console.log(`Arquivo DOC/DOCX estimado em ${estimatedPages} páginas baseado no tamanho: ${this.formatFileSize(file.size)}`)

      return this.generateDocFallbackPages(estimatedPages, file.name)
    } catch (error) {
      console.error('Erro ao processar DOC:', error)
      return this.generateDocFallbackPages(50, file.name)
    }
  }

  // ===============================
  // GERAÇÃO DE PÁGINAS FALLBACK
  // ===============================

  static generateFallbackPages(totalPages, fileName) {
    const pages = []
    const bookTitle = fileName.replace(/\.[^/.]+$/, '') // Remove extensão

    console.log(`Gerando ${totalPages} páginas de fallback para: ${bookTitle}`)

    for (let i = 1; i <= totalPages; i++) {
      let content = ''

      // Página de título
      if (i === 1) {
        content = `${bookTitle}

Esta é a página de título do livro. O conteúdo original não pôde ser extraído automaticamente do arquivo PDF, mas o documento foi carregado com sucesso.

Para visualizar o conteúdo completo, abra o arquivo PDF original diretamente.

Páginas disponíveis: ${totalPages}
Arquivo: ${fileName}

Página ${i} de ${totalPages}`
      }
      // Índice
      else if (i === 2) {
        const chaptersCount = Math.min(8, Math.floor(totalPages / 10))
        content = `Índice

Este livro contém ${totalPages} páginas. Abaixo está uma estrutura estimada baseada no tamanho do documento:

`
        for (let ch = 1; ch <= chaptersCount; ch++) {
          const startPage = Math.floor((ch - 1) * (totalPages / chaptersCount)) + 3
          content += `Capítulo ${ch} ........................... ${startPage}\n`
        }

        content += `

Nota: Este índice foi gerado automaticamente. Para ver o índice real, consulte o arquivo PDF original.

Página ${i} de ${totalPages}`
      }
      // Páginas de conteúdo
      else if (i <= Math.floor(totalPages * 0.2)) {
        content = `Capítulo 1: Introdução

O conteúdo desta página faz parte da seção introdutória do livro "${bookTitle}".

Esta é uma página gerada automaticamente pois não foi possível extrair o texto original do PDF. O documento contém ${totalPages} páginas de conteúdo real que podem ser acessadas através do arquivo original.

Para uma experiência de leitura completa, recomendamos:
• Acessar o arquivo PDF original
• Usar um leitor de PDF dedicado
• Verificar se há versões alternativas do documento

Página ${i} de ${totalPages}`
      }
      else if (i <= Math.floor(totalPages * 0.8)) {
        const chapterNum = Math.floor((i / totalPages) * 5) + 2
        content = `Capítulo ${chapterNum}: Desenvolvimento

Esta página contém parte do desenvolvimento principal da obra "${bookTitle}".

Conteúdo original: Esta página continha texto, figuras ou outros elementos que não puderam ser extraídos automaticamente. O processamento de PDF encontrou limitações técnicas que impediram a extração completa do conteúdo.

Informações da página:
• Número: ${i} de ${totalPages}
• Seção: Desenvolvimento principal
• Progresso: ${Math.round((i / totalPages) * 100)}% do documento

Para acessar o conteúdo completo desta página, consulte o arquivo PDF original.

Página ${i} de ${totalPages}`
      }
      else {
        content = `Capítulo Final: Conclusões

Esta página faz parte da seção final do livro "${bookTitle}".

Como parte das páginas finais deste documento, esta seção tipicamente contém:
• Conclusões e considerações finais
• Referências bibliográficas
• Anexos ou apêndices
• Índice remissivo

O conteúdo específico desta página não pôde ser extraído automaticamente do PDF original. Para uma leitura completa e precisa, recomendamos consultar diretamente o arquivo PDF.

Progresso de leitura: ${Math.round((i / totalPages) * 100)}%

Página ${i} de ${totalPages}`
      }

      pages.push({
        pageNumber: i,
        content: content,
        type: 'fallback'
      })
    }

    console.log(`Páginas de fallback geradas com sucesso: ${pages.length} páginas`)
    return pages
  }

  // ===============================
  // GERAÇÃO DE PÁGINAS FALLBACK PARA DOC
  // ===============================

  static generateDocFallbackPages(totalPages, fileName) {
    const docPages = []
    const bookTitle = fileName.replace(/\.[^/.]+$/, '') // Remove extensão
    const extension = fileName.split('.').pop().toUpperCase()

    console.log(`Gerando ${totalPages} páginas de fallback para documento ${extension}: ${bookTitle}`)

    for (let i = 1; i <= totalPages; i++) {
      let content = ''

      // Página de título
      if (i === 1) {
        content = `${bookTitle}

Este é um documento ${extension} que foi carregado no sistema.

NOTA IMPORTANTE: O conteúdo deste arquivo ${extension} não pode ser extraído automaticamente devido às limitações técnicas atuais do sistema.

Para implementar a extração completa de texto de arquivos ${extension}, seria necessário:
• Para DOCX: Integração com mammoth.js ou similar
• Para DOC: Conversores específicos para formato legado
• Processamento server-side para maior compatibilidade

Páginas estimadas: ${totalPages}
Tamanho do arquivo: ${this.formatFileSize(fileName.size || 0)}

Para visualizar o conteúdo completo, abra o arquivo original.

Página ${i} de ${totalPages}`
      }
      // Página de informações
      else if (i === 2) {
        content = `Informações sobre o Documento

Arquivo: ${fileName}
Tipo: Documento ${extension}
Páginas estimadas: ${totalPages}

Limitações atuais:
• Extração de texto automática não disponível
• Conteúdo apresentado como placeholder
• Imagens e formatação não preservadas

Recursos disponíveis:
• Upload e armazenamento do arquivo original
• Sistema de marcadores e anotações
• Controle de progresso de leitura
• Histórico de empréstimos

Para uma experiência completa de leitura, recomendamos usar um editor de documentos compatível com ${extension}.

Página ${i} de ${totalPages}`
      }
      // Páginas de conteúdo
      else {
        const section = Math.floor((i - 2) / Math.max(1, Math.floor(totalPages / 5))) + 1
        const sectionNames = ['Introdução', 'Desenvolvimento', 'Análise', 'Discussão', 'Conclusões']
        const sectionName = sectionNames[Math.min(section - 1, sectionNames.length - 1)]

        content = `${sectionName} - Seção ${section}

Esta página faz parte da seção "${sectionName}" do documento "${bookTitle}".

Conteúdo Original: Esta página continha texto formatado, possivelmente incluindo:
• Parágrafos de texto
• Títulos e subtítulos
• Listas numeradas ou com marcadores
• Tabelas e figuras
• Referências e citações

Informações da página:
• Número: ${i} de ${totalPages}
• Seção estimada: ${sectionName}
• Progresso: ${Math.round((i / totalPages) * 100)}% do documento
• Tipo de arquivo: ${extension}

NOTA: Este é um conteúdo placeholder. O texto real está disponível apenas no arquivo ${extension} original.

Para acessar o conteúdo completo, abra o arquivo original em um editor compatível.

Página ${i} de ${totalPages}`
      }

      docPages.push({
        pageNumber: i,
        content: content,
        type: 'doc-fallback'
      })
    }

    console.log(`Páginas de fallback DOC geradas com sucesso: ${docPages.length} páginas`)
    return docPages
  }

  // ===============================
  // RECUPERAÇÃO DE ARQUIVOS
  // ===============================

  static async getBookFile(filePath) {
    try {
      const { data, error } = await supabase.storage
        .from('book-files')
        .download(filePath)

      if (error) throw error

      return { success: true, data }
    } catch (error) {
      console.error('Erro ao baixar arquivo:', error)
      return { success: false, error: error.message }
    }
  }

  static getBookFileUrl(filePath) {
    const { data } = supabase.storage
      .from('book-files')
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  // ===============================
  // REMOÇÃO DE ARQUIVOS
  // ===============================

  static async deleteBookFile(filePath) {
    try {
      const { error } = await supabase.storage
        .from('book-files')
        .remove([filePath])

      if (error) throw error

      return { success: true }
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // UTILITÁRIOS
  // ===============================

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  static isValidImageFile(file) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    return allowedTypes.includes(file.type)
  }

  static isValidBookFile(file) {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    return allowedTypes.includes(file.type)
  }

  // ===============================
  // UTILITÁRIOS PARA GERAÇÃO DE ÍNDICE
  // ===============================

  static generateAutomaticTOC(pages) {
    try {
      const chapters = []
      let currentChapter = null

      // Palavras-chave que indicam início de capítulos
      const chapterKeywords = [
        'capítulo', 'chapter', 'seção', 'section', 'parte', 'part',
        'introdução', 'introduction', 'conclusão', 'conclusion',
        'metodologia', 'methodology', 'resultados', 'results',
        'discussão', 'discussion', 'referências', 'references'
      ]

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i]
        const lines = page.content.split('\n')

        // Procurar por títulos de capítulos
        for (const line of lines) {
          const lineLC = line.toLowerCase().trim()

          // Verificar se a linha contém palavras-chave de capítulo
          const hasChapterKeyword = chapterKeywords.some(keyword =>
            lineLC.includes(keyword) && lineLC.length < 100
          )

          if (hasChapterKeyword || lineLC.match(/^(capítulo|chapter)\s*\d+/)) {
            // Finalizar capítulo anterior se existir
            if (currentChapter) {
              currentChapter.endPage = page.pageNumber - 1
              chapters.push(currentChapter)
            }

            // Criar novo capítulo
            currentChapter = {
              id: chapters.length + 1,
              title: line.trim() || `Capítulo ${chapters.length + 1}`,
              startPage: page.pageNumber,
              endPage: pages.length // Será ajustado quando encontrar o próximo
            }
            break
          }
        }
      }

      // Finalizar último capítulo
      if (currentChapter) {
        currentChapter.endPage = pages.length
        chapters.push(currentChapter)
      }

      // Se não encontrou nenhum capítulo, criar estrutura básica
      if (chapters.length === 0) {
        const pagesPerChapter = Math.max(10, Math.floor(pages.length / 5))

        for (let i = 0; i < 5; i++) {
          const startPage = (i * pagesPerChapter) + 1
          const endPage = Math.min(startPage + pagesPerChapter - 1, pages.length)

          if (startPage <= pages.length) {
            const chapterNames = [
              'Introdução', 'Desenvolvimento', 'Metodologia',
              'Resultados', 'Conclusões'
            ]

            chapters.push({
              id: i + 1,
              title: chapterNames[i] || `Capítulo ${i + 1}`,
              startPage: startPage,
              endPage: endPage
            })
          }
        }
      }

      console.log(`TOC automático gerado: ${chapters.length} capítulos`)
      return chapters

    } catch (error) {
      console.error('Erro ao gerar TOC automático:', error)

      // Fallback: estrutura simples
      return [
        { id: 1, title: 'Introdução', startPage: 1, endPage: Math.floor(pages.length * 0.2) },
        { id: 2, title: 'Desenvolvimento', startPage: Math.floor(pages.length * 0.2) + 1, endPage: Math.floor(pages.length * 0.8) },
        { id: 3, title: 'Conclusões', startPage: Math.floor(pages.length * 0.8) + 1, endPage: pages.length }
      ]
    }
  }

  // ===============================
  // VALIDAÇÃO DE ARQUIVOS
  // ===============================

  static validateFile(file, type = 'book') {
    const errors = []

    if (!file) {
      errors.push('Nenhum arquivo selecionado')
      return { valid: false, errors }
    }

    if (type === 'cover') {
      // Validar capa
      if (!this.isValidImageFile(file)) {
        errors.push('Formato de imagem inválido. Use JPEG, PNG, GIF ou WebP.')
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB
        errors.push('Arquivo de capa muito grande. Máximo: 5MB.')
      }
    } else if (type === 'book') {
      // Validar livro
      if (!this.isValidBookFile(file)) {
        errors.push('Formato de arquivo inválido. Use PDF, DOC ou DOCX.')
      }

      if (file.size > 100 * 1024 * 1024) { // 100MB
        errors.push('Arquivo muito grande. Máximo: 100MB.')
      }

      if (file.size < 1024) { // 1KB
        errors.push('Arquivo muito pequeno. Mínimo: 1KB.')
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      fileInfo: {
        name: file.name,
        size: this.formatFileSize(file.size),
        type: file.type
      }
    }
  }
}

export default StorageService
