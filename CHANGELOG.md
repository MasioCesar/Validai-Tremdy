# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo. O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/).

## [1.0.0] - 2026-06-26

### Adicionado

- **Fase 3 (F3):** Calibração de pesos por Machine Learning (ML) e implementação do painel de comparação AHP vs ML.
- **Fase 2 (F2):** Estruturação da API do backend em FastAPI, integração com banco de dados PostgreSQL (utilizando JSONB) e construção dos motores de decisão multicritério AHP e TOPSIS.
- **Fase 1 (F1):** Implementação de controle de acesso baseado em papéis (RBAC) e validação de schemas utilizando a biblioteca Zod.
- **Infraestrutura:** Dockerização completa do ambiente (Frontend, Backend e Banco de Dados) e atualização do README com instruções de execução isolada e em nuvem.
- **Interface:** Criação do protótipo inicial do front-end do Validaí (Sistema de Apoio à Decisão Multicritério).