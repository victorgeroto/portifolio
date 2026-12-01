<div align="center">

# Victor Toledo

**Desenvolvedor Full Stack · Pesquisador em Engenharia de Software**
Sorocaba, SP · Brasil

[![LinkedIn](https://img.shields.io/badge/LinkedIn-victortoledo28-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/victortoledo28/)
[![GitHub](https://img.shields.io/badge/GitHub-victorgeroto-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/victorgeroto)
[![E-mail](https://img.shields.io/badge/E--mail-victorgeroto28%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:victorgeroto28@gmail.com)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark-v2.jpg">
  <img alt="Página inicial do portfólio de Victor Toledo" src="docs/hero-light-v2.jpg">
</picture>

## Sobre mim

Tenho 19 anos e sou desenvolvedor full stack, com formação técnica e tecnológica pelo SENAI. Gosto de participar de todo o ciclo de um produto: entender o problema, levantar requisitos, desenhar a solução, implementar e acompanhar a entrega em produção.

Hoje divido meu tempo entre o desenvolvimento de plataformas web na **[T4E Group](https://t4egroup.com.br)** e uma **iniciação científica** em Engenharia de Software no UNISENAI-SP, onde avalio decisões de arquitetura com método e dados.

## O que faço hoje

**Desenvolvedor Web Full Stack · T4E Group** · desde abril de 2026

- **Plataforma de recrutamento (B2B/B2C):** funcionalidades de ponta a ponta com interfaces em Next.js, regras de negócio e APIs em Django, modelagem no PostgreSQL e um pipeline Kanban de vagas e candidatos com correspondência algorítmica.
- **Integrações:** conecto o produto a IA, Asaas, Indeed e Google Jobs, cuidando dos contratos entre serviços e da experiência de publicação e candidatura.
- **Plataforma de treinamento e compliance:** recursos multi-tenant com isolamento por cliente, assinatura digital HMAC SHA-256, trilhas de auditoria em MongoDB e entrega contínua no Google Cloud com Spring Boot, Next.js e TypeScript.
- **Forma de trabalho:** Scrum e GitFlow, da descoberta à revisão de código e à entrega em nuvem.

## Pesquisa · Iniciação Científica

> **Organizar melhor o código por dentro custa desempenho?**

Construí a mesma aplicação de tarefas três vezes, sempre implantada como monólito, mudando apenas a organização interna do código: **módulo único**, **arquitetura em camadas (MVC)** e **Clean Architecture**. Domínio, contrato HTTP, banco de dados, imagem Docker e limites de CPU e memória são idênticos nas três versões.

Foram **180 medições** de desempenho em 5 rodadas, com cenários de uso, carga de 1 a 100 conexões e escala vertical de 0,5 a 2 vCPU. Além disso, medi o código (tamanho, acoplamento, cobertura de testes) e o esforço de três mudanças típicas. A análise usa Kruskal-Wallis, Mann-Whitney com ajuste de Holm e delta de Cliff.

| Indicador | Módulo único | Camadas | Clean |
| --- | ---: | ---: | ---: |
| Vazão com 100 conexões (req/s) | 747 | 708 | 607 |
| Latência p99 com 100 conexões (ms) | 260 | 374 | 656 |
| Linhas de código | 205 | 356 | 565 |
| Arquivos da regra de negócio que dependem de infraestrutura | 100% | 50% | 0% |
| Cobertura de testes da camada de negócio | 78% | 96% | 94% |

**O que os dados mostram:** até carga moderada, as três versões empatam em vazão e latência. O custo de mais camadas aparece com 100 conexões simultâneas e no tamanho do código. Em troca, a Clean Architecture deixa a regra de negócio livre de infraestrutura e mais fácil de testar.

Para apresentar o estudo, criei uma **interface web** (React, Recharts e um serviço de benchmark) que mostra as métricas, executa os testes de carga e documenta o protocolo. O trabalho virou um resumo expandido preparado para o **21º CONTECSI (USP)** e um banner para o **III Congresso UniSENAI-SP**.

📂 [Repositório da pesquisa](https://github.com/victorgeroto/iniciacao-cientifica-engenharia-de-software)

<img alt="Interface web da pesquisa com métricas de código das três versões" src="frontend/public/projects/iniciacao-cientifica/desktop-metricas.jpg">

## Projetos em destaque

| Projeto | O que é | Stack |
| --- | --- | --- |
| **[CreatorFlow](https://github.com/victorgeroto/CreatorFlow)** | SaaS financeiro para criadores digitais MEI. Reúne receitas de Hotmart, YouTube, Kiwify e mentorias, controla DAS e limite anual e tem planos com checkout. | Next.js · FastAPI · PostgreSQL · Stripe · JWT |
| **[GreenAgri](https://github.com/victorgeroto/GreenAgri)** | Gestão rural com várias fazendas isoladas, estoque, safras em mapa, frota, equipe e sensores IoT. Funciona offline e sincroniza depois. | React · Spring Boot · PostgreSQL · PWA · ESP32 |
| **[Expo + Java Offline First](https://github.com/victorgeroto/java-offline-first)** | App mobile que salva cadastros sem internet ou com o backend fora do ar e sincroniza quando a conexão volta. | React Native · Expo · SQLite · Spring Boot |
| **[Interfaces Industriais 2.0](https://github.com/victorgeroto/InterfacesIndustriais2.0)** | Sistema supervisório web com dispositivos, alarmes, históricos e controle de usuários. | Next.js · TypeScript · OPC-UA |
| **Tech Week SENAI** | Hotsite da Semana de Tecnologia 2025 da Faculdade SENAI Sorocaba, pensado primeiro para o celular. | Front-end responsivo |

<img alt="Seção de projetos do portfólio com o caderno da iniciação científica" src="docs/projects-dark.jpg">

## Tecnologias

| Área | Ferramentas |
| --- | --- |
| Linguagens | TypeScript · JavaScript · Python · Java · C# |
| Frontend | React · Next.js · Tailwind CSS · React Native |
| Backend | Node.js · FastAPI · Django / DRF · Spring Boot · ASP.NET Core |
| Bancos de dados | PostgreSQL · MySQL · MongoDB · SQLite |
| Cloud e DevOps | AWS · Google Cloud · Docker · CI/CD |
| Processo | Git · GitFlow · Scrum · Power BI |

## Formação e certificações

- **Análise e Desenvolvimento de Sistemas** · SENAI Sorocaba · conclusão prevista em 2026
- **Técnico em Desenvolvimento de Sistemas** · SENAI Sorocaba · 2024, concluído com desempenho máximo excedido
- **AWS Academy Graduate · Cloud Developing** · AWS Academy · 2026 · [credencial](https://www.credly.com/go/RLtnCs3j)
- **Google Cloud Foundations** · SENAI São Paulo · 2025
- **Microsoft Power BI** · SENAI São Paulo · 2025

## Sobre este portfólio

Este repositório guarda o código do meu site pessoal. Ele foi feito do zero com **React, Vite, TypeScript e Tailwind**, tem uma **visualização 3D em Three.js** que apresenta os projetos no celular e no monitor, está em **português e inglês**, tem tema claro e escuro, paleta de comandos (Ctrl+K) e uma API em **FastAPI** que serve o conteúdo e os dados do GitHub.

## Vamos conversar

Estou aberto a oportunidades em desenvolvimento full stack, inclusive remotas. O jeito mais rápido de falar comigo é pelo [LinkedIn](https://www.linkedin.com/in/victortoledo28/) ou por [e-mail](mailto:victorgeroto28@gmail.com).

---

<sub>© 2026 Victor Toledo. Todos os direitos reservados. O código está público para consulta. Textos, imagens, currículo e identidade visual não podem ser reutilizados sem autorização.</sub>
