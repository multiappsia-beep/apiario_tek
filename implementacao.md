# Apiário Tech — Plano de Implementação

> Baseado no Documento de Apresentação v1.0 (22 de julho de 2026)
> Responsável: Patrícia Silva

---

## Índice

1. [Visão Geral do Projeto](#1-visão-geral-do-projeto)
2. [Estado Atual](#2-estado-atual)
3. [Fase 1 — Conclusão do Frontend MVP](#3-fase-1--conclusão-do-frontend-mvp)
4. [Fase 2 — Validação de Hardware e Firmware](#4-fase-2--validação-de-hardware-e-firmware)
5. [Fase 3 — Integração End-to-End](#5-fase-3--integração-end-to-end)
6. [Fase 4 — Qualidade e Robustez](#6-fase-4--qualidade-e-robustez)
7. [Fase 5 — Deploy e Piloto](#7-fase-5--deploy-e-piloto)
8. [Fase 6 — Evolução e Funcionalidades Avançadas](#8-fase-6--evolução-e-funcionalidades-avançadas)
9. [Sugestões de Melhoria](#9-sugestões-de-melhoria)
10. [Cronograma Estimado](#10-cronograma-estimado)
11. [Critérios de Aceitação por Fase](#11-critérios-de-aceitação-por-fase)

---

## 1. Visão Geral do Projeto

Plataforma IoT de monitorização apícola composta por três componentes:

| Componente | Tecnologia | Estado |
|---|---|---|
| Firmware | Arduino C++ (ESP32) | Sketches de teste criados |
| Backend | Node.js + Express 5 + TypeScript + Prisma 7 + PostgreSQL 16 | Funcional |
| Frontend | React 19 + Vite + TypeScript + Recharts | Parcialmente funcional |

**Fluxo de dados:** Sensores → ESP32 → microSD (CSV) → Importação manual → Backend → Frontend

---

## 2. Estado Atual

### Concluído
- ✅ Backend REST completo (20+ endpoints)
- ✅ Autenticação JWT (registo + login)
- ✅ CRUD de apiários, colmeias, dispositivos e intervenções
- ✅ Importação CSV com validação, deduplicação e relatório de erros
- ✅ Motor de regras de alerta
- ✅ Base de dados com migrations e seed
- ✅ Contrato de telemetria v1.0
- ✅ Frontend: Login, Registo, Dashboard com última leitura
- ✅ 6 sketches de teste isolados (firmware)

### Em Desenvolvimento
- ◐ Histórico com gráficos interativos
- ◐ Página de importação CSV
- ◐ Gestão visual de colmeias
- ◐ Página de intervenções

### Pendente
- ○ Firmware base integrado
- ○ Validação em bancada
- ○ Testes automatizados
- ○ Deploy em produção

---

## 3. Fase 1 — Conclusão do Frontend MVP

**Objetivo:** Completar todas as páginas do frontend para ter uma aplicação web utilizável.

**Duração estimada:** 1–2 semanas

### 3.1 Página de Histórico com Gráficos (Prioridade: Alta)

- [ ] Criar componente `HistoryPage` com filtros (colmeia, período, métrica)
- [ ] Integrar Recharts para gráficos de linhas (temperatura, humidade, peso)
- [ ] Implementar seleção de intervalo temporal (24h, 7d, 30d, personalizado)
- [ ] Adicionar paginação e lazy loading dos dados
- [ ] Suporte a múltiplas métricas no mesmo gráfico (toggle)
- [ ] Tooltip com valores exatos ao hover
- [ ] Estado de loading e estado vazio (sem dados)

### 3.2 Página de Importação CSV (Prioridade: Alta)

- [ ] Criar componente `ImportPage` com zona de drag & drop
- [ ] Upload via Multer com feedback de progresso
- [ ] Exibir relatório pós-importação (linhas importadas, duplicadas, erros)
- [ ] Validação client-side do formato antes do upload
- [ ] Histórico de importações anteriores
- [ ] Tratamento de erros de rede durante upload

### 3.3 Gestão Visual de Colmeias e Dispositivos (Prioridade: Média)

- [ ] Vista em grelha/cartões das colmeias com estado visual
- [ ] Indicador de última leitura (há quanto tempo)
- [ ] Associação visual colmeia ↔ dispositivo
- [ ] Formulário de criação/edição de colmeia
- [ ] Formulário de registo de dispositivo
- [ ] Estado do dispositivo (ativo, inativo, sem dados)

### 3.4 Página de Intervenções (Prioridade: Média)

- [ ] Listagem cronológica de intervenções por colmeia
- [ ] Formulário de nova intervenção (tipo: inspeção, alimentação, tratamento, colheita)
- [ ] Filtros por tipo e por colmeia
- [ ] Anexar notas e observações

### 3.5 Página de Alertas e Regras (Prioridade: Média)

- [ ] Listagem de alertas com estado (ativo, reconhecido)
- [ ] Botão de reconhecimento (acknowledge)
- [ ] CRUD de regras de alerta (métrica, operador, limiar)
- [ ] Notificação visual de alertas ativos no layout (badge no menu)

### 3.6 Design Responsivo e UX (Prioridade: Baixa)

- [ ] Layout responsivo (mobile-first)
- [ ] Menu hamburger em mobile
- [ ] Feedback visual consistente (toasts, spinners)
- [ ] Dark mode (opcional)

---

## 4. Fase 2 — Validação de Hardware e Firmware

**Objetivo:** Validar todos os sensores em bancada e desenvolver o firmware integrado.

**Duração estimada:** 2–4 semanas

### 4.1 Validação em Bancada (Prioridade: Crítica)

- [ ] Teste isolado BME280 (temperatura, humidade, pressão)
- [ ] Teste isolado DS18B20 × 2 (temperatura do ninho)
- [ ] Teste isolado HX711 + célula de carga (peso)
- [ ] Teste isolado RTC DS3231 (data/hora)
- [ ] Teste isolado microSD (escrita/leitura CSV)
- [ ] Teste isolado OLED (display de estado)
- [ ] Documentar resultados de cada teste
- [ ] Identificar e resolver problema do microSD

### 4.2 Resolução do Problema do microSD (Prioridade: Crítica)

- [ ] Diagnosticar causa raiz (SPI, filesystem, cartão)
- [ ] Testar com cartão de qualidade industrial
- [ ] Implementar escrita segura (flush, sync)
- [ ] Testar resistência a reinícios durante escrita
- [ ] Implementar fallback em caso de falha (buffer em RAM)

### 4.3 Firmware Base Integrado (Prioridade: Alta)

- [ ] Arquitetura modular do firmware (módulos por sensor)
- [ ] Ciclo principal: leitura → validação → formatação → escrita CSV
- [ ] Implementar contrato de telemetria v1.0 no firmware
- [ ] Gestão de energia (deep sleep entre leituras)
- [ ] Display OLED com estado atual e última leitura
- [ ] Códigos de estado (OK, BME280_FAIL, SD_FAIL, etc.)
- [ ] Valor sentinela (-127.00) para falhas de sensor
- [ ] Rotação de ficheiros CSV (um por dia ou por tamanho)
- [ ] Watchdog timer para recuperação de bloqueios

### 4.4 Calibração da Balança (Prioridade: Alta)

- [ ] Procedimento de calibração com pesos conhecidos
- [ ] Fator de calibração armazenado em EEPROM/NVS
- [ ] Teste de linearidade (vários pesos)
- [ ] Teste de estabilidade (leitura contínua 1h)
- [ ] Compensação de temperatura (se aplicável)

### 4.5 Teste Contínuo de Bancada (Prioridade: Alta)

- [ ] Executar firmware integrado por 72h+ sem intervenção
- [ ] Verificar consistência das leituras
- [ ] Verificar integridade dos ficheiros CSV
- [ ] Monitorizar consumo energético
- [ ] Testar comportamento com falha de alimentação
- [ ] Documentar resultados e ajustar intervalos de leitura

---

## 5. Fase 3 — Integração End-to-End

**Objetivo:** Validar o percurso completo: ESP32 → CSV → Importação → Backend → Dashboard.

**Duração estimada:** 1–2 semanas

### 5.1 Percurso Completo de Dados

- [ ] Gerar CSV real a partir do ESP32
- [ ] Importar no backend via frontend
- [ ] Verificar que dados aparecem corretamente no dashboard
- [ ] Verificar histórico com dados reais
- [ ] Validar deduplicação (importar mesmo ficheiro 2×)
- [ ] Validar rejeição de valores sentinela (-127.00)
- [ ] Validar motor de alertas com dados reais

### 5.2 Testes de Integração

- [ ] Teste de importação com ficheiro válido
- [ ] Teste de importação com ficheiro corrompido
- [ ] Teste de importação com colunas em falta
- [ ] Teste de importação com timestamps inválidos
- [ ] Teste de importação com device_id inexistente
- [ ] Teste de deduplicação
- [ ] Teste de geração de alertas

### 5.3 Ajustes e Correções

- [ ] Corrigir bugs encontrados na integração
- [ ] Ajustar formato CSV se necessário (manter compatibilidade v1.0)
- [ ] Otimizar performance de importação para ficheiros grandes

---

## 6. Fase 4 — Qualidade e Robustez

**Objetivo:** Garantir fiabilidade, segurança e manutenibilidade do sistema.

**Duração estimada:** 2–3 semanas

### 6.1 Testes Automatizados — Backend

- [ ] Configurar framework de testes (Vitest ou Jest)
- [ ] Testes unitários: validação Zod, utils, helpers
- [ ] Testes unitários: motor de alertas
- [ ] Testes de integração: endpoints de autenticação
- [ ] Testes de integração: CRUD de apiários, colmeias, dispositivos
- [ ] Testes de integração: importação CSV
- [ ] Testes de integração: motor de alertas end-to-end
- [ ] Testes de integração: intervenções
- [ ] Coverage mínima: 80% nas rotas críticas

### 6.2 Testes Automatizados — Frontend

- [ ] Configurar Vitest + React Testing Library
- [ ] Testes de componentes: formulários, filtros, gráficos
- [ ] Testes de integração: fluxo de login
- [ ] Testes de integração: fluxo de importação
- [ ] Testes de hooks personalizados (auth, API)

### 6.3 Segurança

- [ ] Auditoria de validação de inputs (todos os endpoints)
- [ ] Verificar rate limiting (login, importação)
- [ ] Verificar proteção CORS
- [ ] Verificar expiração e renovação de JWT
- [ ] Verificar isolamento de dados por utilizador
- [ ] Adicionar headers de segurança (Helmet.js)
- [ ] Sanitização de inputs contra XSS/SQL injection
- [ ] Revisão de permissões em todas as rotas

### 6.4 Logging e Observabilidade

- [ ] Logging estruturado no backend (Winston ou Pino)
- [ ] Log de importações (sucesso, erros, duplicados)
- [ ] Log de autenticação (logins, falhas)
- [ ] Log de alertas gerados
- [ ] Health check endpoint

---

## 7. Fase 5 — Deploy e Piloto

**Objetivo:** Colocar a plataforma em produção e iniciar piloto com 2 colmeias.

**Duração estimada:** 1–2 semanas (deploy) + 4–8 semanas (piloto)

### 7.1 Preparação para Produção

- [ ] Configurar ambiente de produção (VPS ou cloud)
- [ ] Configurar PostgreSQL em produção
- [ ] Configurar variáveis de ambiente seguras
- [ ] Configurar HTTPS (Let's Encrypt / Cloudflare)
- [ ] Configurar reverse proxy (Nginx / Caddy)
- [ ] Build otimizado do frontend (Vite production build)
- [ ] Configurar PM2 ou systemd para o backend
- [ ] Configurar backups automáticos da base de dados

### 7.2 CI/CD

- [ ] Pipeline GitHub Actions: lint + testes + build
- [ ] Deploy automático para staging na branch `develop`
- [ ] Deploy manual para produção na branch `main`
- [ ] Verificação de tipos TypeScript no pipeline

### 7.3 Piloto Prolongado

- [ ] Instalar ESP32 no apiário com painel solar + bateria
- [ ] Recolher dados durante 4–8 semanas
- [ ] Importar CSV regularmente (semanal ou quinzenal)
- [ ] Monitorizar estabilidade do firmware
- [ ] Monitorizar autonomia energética
- [ ] Validar qualidade dos dados recolhidos
- [ ] Recolher feedback de utilização
- [ ] Documentar lições aprendidas

---

## 8. Fase 6 — Evolução e Funcionalidades Avançadas

**Objetivo:** Expandir a plataforma com funcionalidades de longo prazo.

**Duração estimada:** Contínuo (3–12 meses)

### 8.1 Comunicação Automática (Prioridade: Média)

- [ ] Avaliar opções: 4G (SIM800/SIM7600), LoRa (SX1276), Wi-Fi
- [ ] Implementar envio automático de telemetria via API
- [ ] Endpoint POST `/api/telemetry/ingest` para receção direta
- [ ] Autenticação de dispositivos (API key por device)
- [ ] Buffer local + reenvio em caso de falha de comunicação
- [ ] Fallback para CSV se comunicação automática falhar

### 8.2 Aplicação Móvel / PWA (Prioridade: Baixa)

- [ ] Converter frontend em PWA (manifest, service worker)
- [ ] Suporte offline para consulta de últimos dados
- [ ] Notificações push para alertas críticos
- [ ] Alternativa: React Native / Expo para app nativa

### 8.3 Alertas Avançados (Prioridade: Média)

- [ ] Alertas por padrões históricos (tendência de peso, variação térmica)
- [ ] Notificações por email/SMS/Telegram
- [ ] Níveis de severidade (info, warning, critical)
- [ ] Escalamento automático se alerta não for reconhecido

### 8.4 Deteção de Vespa velutina (Prioridade: Baixa)

- [ ] Investigar sensores adequados (câmara, microfone, vibração)
- [ ] Prototipar deteção por áudio ou imagem
- [ ] Integrar com sistema de alertas existente

### 8.5 Inteligência Artificial (Prioridade: Baixa)

- [ ] Análise preditiva de enxameação (padrões de temperatura/peso)
- [ ] Deteção de anomalias em séries temporais
- [ ] Recomendações de intervenção baseadas em histórico
- [ ] Modelo treinado com dados do piloto

### 8.6 Multi-Utilizador e Partilha (Prioridade: Baixa)

- [ ] Partilha de apiários entre utilizadores
- [ ] Roles e permissões (admin, operador, leitura)
- [ ] Exportação de relatórios (PDF, Excel)

---

## 9. Sugestões de Melhoria

### 9.1 Arquitetura e Código

| # | Sugestão | Justificação |
|---|---|---|
| 1 | **Monorepo com Turborepo ou pnpm workspaces** | Partilhar tipos TypeScript entre backend e frontend (contrato de telemetria, DTOs). Reduz duplicação e erros de sincronização. |
| 2 | **Camada de serviços no backend** | Separar lógica de negócio dos controladores. Facilita testes unitários e reutilização. |
| 3 | **API versionada (`/api/v1/`)** | Permite evolução da API sem breaking changes quando adicionar comunicação automática de dispositivos. |
| 4 | **Fila de processamento para importação** | Para ficheiros grandes, processar CSV em background (BullMQ + Redis) e notificar o utilizador quando terminar. |
| 5 | **Validação de schema CSV no firmware e no backend** | Garantir que ambos usam exatamente o mesmo formato. Criar um ficheiro de schema partilhado (JSON Schema ou Zod). |

### 9.2 Firmware e Hardware

| # | Sugestão | Justificação |
|---|---|---|
| 6 | **OTA (Over-The-Air) updates** | Quando houver conectividade, permitir atualizar firmware remotamente sem deslocação ao apiário. |
| 7 | **Checksum/CRC no CSV** | Cada linha com CRC16 para detetar corrupção de dados no microSD. O backend valida e rejeita linhas corrompidas. |
| 8 | **Ficheiro de configuração no SD** | Permitir ajustar intervalo de leitura, thresholds de bateria, etc., sem recompilar firmware. |
| 9 | **LED de estado RGB** | Indicador visual rápido: verde = OK, amarelo = warning, vermelho = falha. Útil para diagnóstico em campo. |
| 10 | **Buzzer piezo para diagnóstico** | Sequência de beeps ao iniciar indica qual sensor falhou (útil sem OLED ou em campo). |

### 9.3 Dados e Análise

| # | Sugestão | Justificação |
|---|---|---|
| 11 | **Agregações periódicas (rollups)** | Tabelas de médias horárias/diárias para acelerar consultas de histórico longo sem perder dados raw. |
| 12 | **Exportação de dados (CSV/JSON)** | Permitir ao utilizador exportar os seus dados para análise externa ou backup. |
| 13 | **Comparação entre colmeias** | Vista comparativa de métricas entre colmeias do mesmo apiário. |
| 14 | **Anotações em gráficos** | Marcar intervenções nos gráficos de telemetria para correlação visual (ex: tratamento → variação de peso). |
| 15 | **Dashboard configurável** | Permitir ao utilizador escolher que métricas e widgets ver no dashboard. |

### 9.4 Operação e Manutenção

| # | Sugestão | Justificação |
|---|---|---|
| 16 | **Monitorização do dispositivo na plataforma** | Página de estado do ESP32: última leitura, bateria, flags de erro, intervalo entre leituras. Alertar se dispositivo "desaparecer". |
| 17 | **Backup automático do microSD** | Firmware mantém 2 cópias rotativas dos últimos dados. Se um ficheiro corromper, o outro está íntegro. |
| 18 | **Modo de manutenção** | Endpoint para marcar dispositivo em manutenção (suprime alertas de "sem dados" durante intervenções). |
| 19 | **Documentação de operação** | Guia passo-a-passo para: trocar cartão SD, substituir bateria, calibrar balança, atualizar firmware. |
| 20 | **Alertas de manutenção preventiva** | Alertar quando bateria < threshold, quando cartão SD está quase cheio, quando leituras estão stale. |

### 9.5 Segurança e Conformidade

| # | Sugestão | Justificação |
|---|---|---|
| 21 | **Refresh tokens** | Access token curto (15min) + refresh token longo (7d) com rotação. Mais seguro que JWT único de longa duração. |
| 22 | **Audit log** | Registar ações críticas (login, importação, eliminação, alteração de regras) com timestamp e IP. |
| 23 | **2FA (TOTP)** | Autenticação de dois fatores opcional para contas admin. |
| 24 | **Rate limiting por dispositivo** | Prevenir abuso no endpoint de ingestão de telemetria (futuro). |

### 9.6 Escalabilidade Futura

| # | Sugestão | Justificação |
|---|---|---|
| 25 | **TimescaleDB (extensão PostgreSQL)** | Otimizado para séries temporais. Compressão automática, retenção configurável, queries mais rápidas. |
| 26 | **Suporte a múltiplos apiários por utilizador** | Já previsto no modelo, mas garantir que a UI escala bem com 10+ apiários e 50+ colmeias. |
| 27 | **Webhooks / API pública** | Permitir integração com outras plataformas (Home Assistant, Node-RED, etc.). |
| 28 | **Suporte a múltiplos tipos de sensor** | Arquitetura de telemetria extensível para futuros sensores (CO2, som, vibração, câmara). |

---

## 10. Cronograma Estimado

```
Semana 1-2    │ Fase 1: Conclusão do Frontend MVP
              │   → Histórico, Importação, Colmeias, Intervenções, Alertas
              │
Semana 3-6    │ Fase 2: Validação de Hardware e Firmware
              │   → Bancada, microSD, firmware integrado, calibração
              │
Semana 7-8    │ Fase 3: Integração End-to-End
              │   → Percurso completo ESP32 → Dashboard
              │
Semana 9-11   │ Fase 4: Qualidade e Robustez
              │   → Testes, segurança, logging
              │
Semana 12-13  │ Fase 5: Deploy e Piloto
              │   → Produção, CI/CD, instalação em campo
              │
Semana 14-22  │ Fase 5 (cont.): Piloto Prolongado
              │   → 4-8 semanas de recolha de dados reais
              │
Mês 6+        │ Fase 6: Evolução
              │   → Comunicação automática, PWA, IA, alertas avançados
```

---

## 11. Critérios de Aceitação por Fase

### Fase 1 — Frontend MVP
- [ ] Todas as páginas do MVP funcionais e navegáveis
- [ ] Dados do backend apresentados corretamente
- [ ] Responsivo em mobile (375px+)
- [ ] Sem erros de consola em utilização normal
- [ ] Build de produção sem erros TypeScript

### Fase 2 — Firmware
- [ ] Todos os 6 sensores validados em bancada com documentação
- [ ] Firmware integrado a correr 72h+ sem falhas
- [ ] CSV gerado em conformidade com contrato de telemetria v1.0
- [ ] Balança calibrada com erro < 5g
- [ ] Consumo em deep sleep < 10mA

### Fase 3 — Integração
- [ ] Percurso completo funcional sem intervenção manual no backend
- [ ] Deduplicação verificada com importações repetidas
- [ ] Alertas gerados corretamente com dados reais
- [ ] Zero perda de dados válidos no percurso

### Fase 4 — Qualidade
- [ ] Coverage de testes > 80% no backend
- [ ] Zero vulnerabilidades críticas (npm audit)
- [ ] Todos os endpoints com validação de input
- [ ] Logging estruturado funcional

### Fase 5 — Deploy
- [ ] Plataforma acessível via HTTPS
- [ ] Backups automáticos configurados e testados
- [ ] CI/CD pipeline funcional
- [ ] Piloto a recolher dados durante 4+ semanas sem perda significativa

---

## Notas Finais

- Cada fase deve terminar com uma **revisão e retrospetiva** antes de avançar para a seguinte.
- O firmware e o frontend podem ser desenvolvidos **em paralelo** a partir da Fase 2, pois o backend já está funcional.
- Manter o **contrato de telemetria v1.0** estável durante todo o MVP. Alterações só na Fase 6 com versionamento.
- Todo o código deve ser commitado no GitHub com mensagens descritivas e, idealmente, com pull requests revistos.

---

*Documento gerado a partir do Apiário Tech — Documento de Apresentação v1.0*
