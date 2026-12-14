# Auditoria da landing page (14/12/2026)

Comparação feita com o código da plataforma em `velora-mt` (branch `feat/pagamento-abacatepay`): catálogo de planos (`0201_catalogo_seed.sql`), pacotes extras (`0701`), plano anual (`0705`, D-052), checkout AbacatePay (D-049) e telas de cadastro e termo do teste.

## O que este PR corrige

| Área | Antes | Agora |
|---|---|---|
| Plano anual | Só uma linha "ou R$ 164/mês no plano anual" | Chave Mensal/Anual nos planos (2 meses grátis): R$ 164, 372 e 664/mês, ou R$ 1.968, 4.464 e 7.968 por ano, com a economia de cada plano. Sob medida marcado como só mensal. Sem JS, o cartão continua mostrando os dois preços |
| Botões dos planos | Todos iam para `login?trial=1` sem dizer qual plano | Levam `&plano=<codigo>&periodicidade=<mensal/anual>`. Hoje a plataforma ignora esses parâmetros (o teste é sempre no Atendimento), mas eles já ficam prontos para o cadastro escolher plano e periodicidade, que é o próximo passo anotado no HANDOFF |
| Link direto | Não existia | `/?periodicidade=anual` abre a página já no anual (útil em campanhas) |
| Pacotes extras | Usuário adicional R$ 49/69/79 por plano; envios R$ 39 no Gestão | Igual ao catálogo da plataforma (D-051): usuário R$ 49/mês, número R$ 79/mês, +25 modelos R$ 29/mês, +10.000 contatos R$ 39/mês, +10.000 envios R$ 49, iguais em todos os planos |
| Contratação | FAQ dizia "para contratar, fale com a gente pelo WhatsApp" | Contratação pela página Meu plano, com Pix ou cartão (checkout AbacatePay), e WhatsApp como alternativa |
| Textos de rascunho visíveis | `[PREENCHER: regra de reembolso do plano anual]` e `[PREENCHER: onde os dados ficam armazenados]` apareciam no FAQ da página inicial | Removidos. O FAQ de cancelamento explica que no anual o cancelamento vale no fim dos 12 meses pagos (regra D-041) |
| FAQ | Sem pergunta sobre cobrança | Nova pergunta "Qual a diferença entre pagar por mês e por ano?" com a regra de troca (teste na hora, assinatura ativa na renovação) |
| Termos de uso 4.2 | Formas de pagamento e vencimento em `[PREENCHER]` | Pix ou cartão na plataforma, vencimento em 5 dias, anual em fatura única e regra de troca mensal/anual. **Revisar com o jurídico antes de publicar** |
| SEO | Sem sitemap, robots sem sitemap, sem dados estruturados, sem `twitter:*`, `theme-color` com a cor antiga | `sitemap.xml` e `robots.txt` gerados no build com o domínio de `VITE_SITE_URL`; JSON-LD de organização e produto com os preços; `twitter:title/description/image`, `og:image:alt`; `theme-color` igual ao fundo |
| Imagem de compartilhamento | `og.png` com 628 KB | `og.jpg` com 70 KB, mesma imagem |
| Página 404 | Endereço errado mostrava a 404 genérica da hospedagem | `404.html` com a marca e links para início, planos e teste grátis |
| Hospedagem (Vercel) | Sem configuração | `vercel.json`: barra no fim das URLs (`/termos` → `/termos/`, igual ao canonical), cache longo para `/assets` e `/fonts`, cabeçalhos de segurança (nosniff, referrer, frame, permissions) |
| Domínio de exemplo | Build passava em silêncio com `PREENCHER-DOMINIO` nos botões | O build avisa e, **na produção da Vercel**, falha se ainda houver domínio de exemplo, para não publicar botões de teste grátis quebrados |

Verificado com Chrome headless (desktop 1440 px e celular 390 px): sem rolagem horizontal, sem erro no console, sem requisição falhando, chave funcionando por clique e por setas do teclado, anúncio para leitor de tela, e axe-core (WCAG 2 A/AA) sem violações.

## Pendências que dependem de vocês

1. **O site publicado está fora do ar.** O endereço do repositório (`veloralp-six.vercel.app`) responde `404: DEPLOYMENT_NOT_FOUND`. É preciso publicar de novo e, de preferência, ligar o domínio definitivo.
2. **Variáveis de ambiente na hospedagem.** O `.env` versionado ainda tem `https://app.PREENCHER-DOMINIO.com.br/login?trial=1` e `https://PREENCHER-DOMINIO.com.br`. Na Vercel, defina `VITE_SIGNUP_URL`, `VITE_SITE_URL` e `VITE_CONTACT_URL` (Production e Preview). Sem isso todos os 7 botões de teste grátis, o canonical, a imagem de compartilhamento e o sitemap apontam para um domínio que não existe.
3. **Pagamento online na plataforma.** O FAQ agora diz que a contratação é feita em Meu plano, por Pix ou cartão. Isso só é verdade depois que a branch `feat/pagamento-abacatepay` (com a migration 0705 do anual) estiver em produção e a chave do AbacatePay configurada. Se o site for ao ar antes, volte esse parágrafo para "fale com a gente".
4. **Textos legais ainda com `[PREENCHER]`** em `/termos/` e `/privacidade/` (aparecem destacados para o visitante): data de publicação, endereço, horário de suporte, regra de reembolso do anual (10.3), prazo de retenção (10.4), foro, hospedagem e país dos dados, ferramenta de medição, meio de cobrança e encarregado (DPO).
5. **Preços dos pacotes extras.** Segui o catálogo da plataforma, mas o D-051 marca esses preços como provisórios. Se mudarem lá, atualize os cartões, a nota dos planos e o FAQ 4.

## Divergências encontradas na plataforma (fora deste repositório)

- **Termo do teste promete 20 usuários.** `frontend/components/TrialPolicyModal.tsx` diz "até 20 (vinte) usuários", mas o teste roda no Plano 2 (Atendimento), que tem 5 usuários (`0201_catalogo_seed.sql`). O 20 vem do plano Legado.
- **Prazo depois do teste.** O mesmo modal diz que o acesso é bloqueado e os dados ficam disponíveis por 7 dias. A landing e os Termos (3.3) dizem 30 dias em somente leitura. Um dos dois precisa mudar, e a versão do termo (`POLITICA_TRIAL_VERSAO`) deve subir junto.
- **Limites do teste.** O modal fala em 100 contatos por campanha; a landing fala em 100 destinatários por dia e 500 envios no total, que também estão no catálogo (`teste_envios_dia`, `teste_envios_total`). Vale citar os três no modal.
- **Cadastro ignora o plano.** `login?trial=1` abre o formulário, mas não lê `plano` nem `periodicidade`. Os botões da landing já mandam os dois.

## Observações sem correção neste PR

- O 3D (`swarm`, three.js) gera um arquivo de 569 KB (144 KB comprimido). No desktop ele começa a baixar junto com a intro; no celular só depois do texto, e não roda com movimento reduzido. Está aceitável; dá para reduzir importando só as partes usadas do three.js.
- Os vídeos (4,7 MB e 2,6 MB) usam `preload="none"` e só baixam no play. Ok.
- O `.env` versionado não tem segredos, mas como a hospedagem deve sobrescrever tudo, o ideal é trocar por um `.env.example`.
