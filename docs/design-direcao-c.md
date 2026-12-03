# Velora: landing page, direção C ("Ruído → Ordem")

## Intenção
Levar donos e gestores de empresas que vendem e atendem pelo WhatsApp a começar o teste grátis de 7 dias. A página toda mostra a mesma ideia: o caos de atender pelo WhatsApp sem ferramenta vira ordem com a Velora.

## Elemento de assinatura
A **bolha de mensagem**. Na seção "O problema", dezenas de bolhas coral se amontoam e se sobrepõem. Conforme a rolagem avança, cada bolha voa até seu lugar em filas por departamento (Vendas, Suporte, Financeiro) e vira uma linha organizada em azul-cobalto. A mesma bolha aparece em todas as demonstrações do produto.

## Sistema visual
- Tema escuro (pedido do cliente). Fundo `#09090A`, seções alternadas `#111113`, superfícies `#151518` / `#1C1C20` / `#26262B`, texto `#F2F2EE` (17,7:1), texto secundário `#A1A1A9` (≥5,9:1 em todas as superfícies).
- Coral `#FF5A36` é só do caos (6,4:1 sobre o fundo). Cobalto `#1F3BFF` é a ordem: preenchimentos e botões com texto branco (6,7:1); `#5B6EFF` para títulos (4,85:1) e `#8C9BFF` para texto pequeno e foco (7,8:1). Seções de destaque (copiloto e CTA final) em cobalto cheio. Sem verde, para não parecer marca do WhatsApp.
- Tipos: Bricolage Grotesque (variável) para títulos gigantes e texto; JetBrains Mono para dados, rótulos e números.
- Seções alternam fundo branco, preto e cobalto para dar ritmo e contraste.
- Logo proposto: palavra "velora" em Bricolage, com um ponto cobalto (a bolha em ordem).

## Movimento
- GSAP + ScrollTrigger: entrada coreografada do hero (SplitText), seção do problema fixada com scrub (caos → ordem), "Como funciona" fixada com progresso, números que contam ao entrar.
- Motion (vanilla): hover/press de botões, cards de plano, links da navegação.
- transitions.dev: tokens de movimento, contador sutil, estados de "pensando" e texto em streaming no copiloto, acordeão do FAQ, menu do celular, hover de "saiba mais".
- `prefers-reduced-motion`: o HTML/CSS já é a versão estática completa; o JS só adiciona movimento dentro de `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`.

## Técnica (decisão minha)
HTML/CSS/JS puro com Vite. Cada seção é um módulo JS e cada demonstração é carregada sob demanda quando se aproxima da tela. Fontes servidas localmente. Animação só de transform e opacity, com duas exceções pequenas herdadas das receitas do transitions.dev: `filter: blur` de 1–2px e a altura do acordeão (grid-rows).

## Fora do escopo
Depoimentos, logos de clientes, números de resultado e selos (não existem dados reais). Marcas da Meta e do WhatsApp: o único uso é a menção textual "API oficial do WhatsApp Business" (decisão do cliente). Os textos falam em "atendimento".

## Versão de impacto (referências: landonorris.com, lusion.co)
- Identidade alinhada ao app Velora: logo e símbolo reais (`frontend/public/brand`), índigo `#4F46E5` sobre azul-marinho `#060912`.
- Palco 3D fixo (Three.js, `src/js/webgl/swarm.js`) com 78 balões de mensagem que contam a história na rolagem: saem do caos e formam uma parede de conversas no hero, viram um anel girando no manifesto e se reorganizam no símbolo da Velora, sobre fundo índigo, na chamada final. O mouse empurra os balões; fora do lugar eles ficam coral.
- Intro com contador e símbolo desenhado (só desktop com mouse), cursor que acompanha o mouse, botões magnéticos, scroll suave (Lenis, só com mouse), textura de grão.
- Cenas: manifesto que acende palavra a palavra, abertura circular da plataforma, janela do produto que se abre em 3D, letreiro que acelera com a rolagem, pilares empilhados como cartões, demos que giram até ficarem de frente, títulos que sobem girando em 3D, planos que viram em 3D e inclinam com o mouse, logotipo gigante desenhado no rodapé.
- Movimento reduzido ou sem WebGL: nada disso roda; a página fica estática e completa, e a chamada final volta ao fundo índigo em CSS.
