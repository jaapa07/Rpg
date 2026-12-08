
---

# Parte 2 — Ecos de Aurora: o jogo feito a partir destas referências

**Ecos de Aurora** é um RPG de ação **completo e 100% offline**, inspirado no gênero e nas mecânicas descritas na Parte 1. Todo o conteúdo é original: nomes, monstros, mapas, arte e música. A arte é desenhada por código (Canvas 2D + three.js), sem imagens externas, e a música é sintetizada em tempo real com WebAudio.

- **Como jogar:** abra `index.html` em qualquer navegador moderno. É um arquivo único, que roda sem internet e sem instalar nada.
- **Progresso:** salvo automaticamente no navegador (`localStorage`) a cada 20 s, ao trocar de mapa e ao subir de nível. Saves da versão 1 são migrados.

## 8. Da referência ao jogo

| Referência (gênero) | Como virou mecânica em Ecos de Aurora |
|---|---|
| Visual 2.5D: sprite 2D sobre cenário 3D | Terreno 3D low-poly com relevo, água, lava, árvores, casas e sombras. Heróis e monstros são sprites chibi 2D desenhados por código, sempre virados para a câmera, com visão de frente e de costas. |
| Câmera isométrica rotacionável | Câmera inclinada que gira (botão direito + arrastar, ou Q/E), com zoom na roda do mouse. |
| Clicar para andar e atacar | Clique no chão para andar (pathfinding A*), clique num monstro para atacar continuamente. Espaço ataca o mais próximo. |
| Mundo grande de mapas conectados | **Continente em grade 8×6**: 43 campos e 5 cidades ligados por portais nas bordas, mais **13 masmorras com vários andares** (30 andares). Cada mapa tem 92–110 tiles de lado. |
| Dois trilhos de progressão | Nível de base até 99 (pontos de atributo) e nível de classe (pontos de habilidade). |
| Árvore de classes | Aprendiz → 6 primeiras classes (Guardião, Arcanista, Patrulheiro, Clérigo, Ladino, Mercador) → **duas opções avançadas para cada uma** (Cavaleiro Rúnico ou Paladino, Arquimago ou Necromante, Atirador de Elite ou Domador de Feras, Sumo-Sacerdote ou Monge, Sombra ou Trovador, Artífice ou Alquimista). |
| Escolhas que marcam o personagem | **Origem** e **dificuldade** na criação; **talentos** a cada 10 níveis (1 entre 3); e a história **A Canção da Aurora**, com 12 capítulos e decisões entre Coração e Ambição que mudam recompensas e o final. |
| Seis atributos com custo crescente | FOR, AGI, VIT, INT, DES e SOR; o custo por ponto sobe a cada 10 pontos. |
| Elemento × elemento, raça, tamanho | 10 elementos com tabela de vantagens, 10 raças e 3 tamanhos. Cada tipo de arma tem eficiência por tamanho. Armas elementais e buffs de encantamento. |
| Efeitos de status | Veneno, queimadura, congelamento, atordoamento, cegueira, lentidão e silêncio — causados por habilidades, monstros e chefes. Ervas e Panaceia curam. |
| Sistema de cartas | **Essências**: cada uma das 242 espécies tem a sua (1% de chance; chefes, 30%), encaixada em equipamentos com espaços `[1]`/`[2]` do tipo certo (arma, armadura, escudo, capa, calçado, chapéu, acessório). Álbum no Bestiário. |
| Refino com risco | +1 a +4 é seguro; acima disso a chance cai e a falha **quebra o item**, a não ser com Pergaminho de Proteção. Cada tentativa gasta uma Pedra de Refino. |
| Forja | 241 receitas: minérios de 10 faixas (Madeira → Cobre → Ferro → Aço → Prata → Mithril → …) dropados por região viram armas e armaduras, às vezes já refinadas. |
| Equipamentos em 8 espaços | Arma, escudo, chapéu, armadura, capa, calçado e 2 acessórios. Armas de duas mãos (arco, katar, machado, lança) bloqueiam o escudo. |
| Chapéus visíveis | 34 chapéus desenhados no sprite (orelhas de gato, auréola, elmo de dragão, cartola, coroa solar…). |
| Monstros elite | 3% dos monstros nascem como **elite**: maiores, com aura dourada, 4× HP e 3× recompensas. |
| Chefes de mundo e de masmorra | 34 chefes com anúncio, ataque em área telegrafado (dá para desviar), status, fúria abaixo de 35% de HP e retorno após alguns minutos. |
| Mascotes | 16 mascotes domesticáveis com petiscos; seguem o herói e dão bônus. |
| Economia | Loja diferente em cada cidade, venda de materiais, zeny de monstros, armazém compartilhado entre cidades e caçadas do quadro. |
| Ciclo social (adaptado ao offline) | Cada cidade tem loja, ferreiro (refino + forja), mestre de classes, curandeira (cura + bênção), guia de portais (teleporte para lugares visitados), armazém e quadro de caçadas. Entrar numa cidade define o ponto de retorno. |
| Trilha por região | Música procedural por bioma e efeitos sonoros sintetizados. |

## 9. Controles

| Ação | Comando |
|---|---|
| Andar | Clique no chão (segure para seguir o mouse) ou **WASD / setas** |
| Celular | Joystick virtual, toque para andar/atacar, botão ⚔️, pinça = zoom, dois dedos = girar câmera |
| Atacar | Clique no monstro · **Espaço/Tab** ataca o mais próximo |
| Girar câmera / zoom | Botão direito + arrastar ou **Q / E** · roda do mouse |
| Atalhos | **1–9** (arraste habilidades e itens para a barra) |
| Magia em área | Aperte o atalho e clique no chão (círculo de mira). Esc cancela. |
| Sentar (regeneração ×2) | **X** |
| Janelas | **C** personagem · **I** inventário · **K** habilidades · **M** mapa-múndi · **J** caçadas · **B** bestiário · **P** mascotes · **T** talentos · **H** conquistas · **O** opções · **Esc** fecha |
| Controle (gamepad) | Analógicos andam/giram a câmera · A ataca/conversa · B cancela · X/Y/LB/RB/LT/RT e direcional = atalhos |

## 10. Mundo e rota de progressão

Começa-se na **Vila Aurora** (sul do continente). Rota sugerida:

1. **Nv. 1–10:** Prado das Flores, Campos Dourados e a Toca dos Gotões. Nível de classe 10 → Mestre Orion → primeira classe.
2. **Nv. 10–30:** Colinas Verdes (Rei Goblin, Mina Abandonada), Lagoa Espelhada, Bosque Sussurrante, Praia Coral e Porto Maré, Bosque Outonal, Savana Rubra, Selva Esmeralda.
3. **Nv. 30–50:** Recife Cintilante (Templo Submerso), Pântano Sombrio (Cripta), Planalto de Pedra (Caverna de Cristal), Oásis, Dunas (Pirâmide), Estepe Ventosa, Cânion. Classe 40 + base 45 → classe avançada.
4. **Nv. 50–80:** Vale das Névoas, Brejo dos Lamentos, Tundra e Vila Floco, Pico Nevado, Geleira Eterna, Terras Vulcânicas (Coração do Vulcão), Ruínas Sombrias.
5. **Nv. 80–99:** Jardim Suspenso, Cume Celestial, Cidade Celestina, Ruínas Celestes e a **Torre do Abismo**.

Novas regiões a leste e ao sul ampliam o mapa:

- **Sul (Nv. 2–68):** Pomar Encantado (Espantalho Gigante), Bosque dos Cervos, Mangue Sussurrante, Arquipélago das Tartarugas, Vale dos Cogumelos Gigantes (Caverna Fúngica), Deserto de Sal, Costa dos Naufrágios (Navio Fantasma) e Recife Abissal (Kraken).
- **Leste (Nv. 44–99):** Aldeia Sakura (cidade), Floresta das Cerejeiras (Kitsune), Planície Tempestuosa, Montanhas de Jade (Templo de Jade), Floresta Petrificada, Terra dos Gigantes (Fortaleza), Bosque Lunar, Pântano Cristalino, Fiorde Congelado e o **Abismo Estelar** (Observatório), lar do Devorador de Estrelas, o desafio final da história.

**Fim de jogo:** a **Guardiã da Fenda** (em todas as cidades) abre a **Fenda Infinita** a partir do nível 60. O andar *n* tem monstros de nível 60 + 2(*n* − 1), reforçados acima do nível original (HP +9% e ATQ +5% por nível de diferença), e um chefe a cada 5 andares. É possível recomeçar de 5 em 5 andares já vencidos. Depois do nível 99, a EXP vai para o **Nível Lenda**.

**Equilíbrio:** `tools/sim-balance.js` simula, nível a nível, um guerreiro, um arqueiro e um mago típicos (atributos, equipamento da faixa, refino) contra os monstros da faixa e mostra tempo para derrotar, dano recebido e minutos por nível. Com ele foram corrigidos o pico de dificuldade do Abismo Estelar (excesso de monstros do elemento Fantasma) e a diferença entre corpo a corpo e arco (precisão com FOR e ajuste de dano).

A **Cronista Aurélia**, presente em todas as cidades, conduz a história principal. Cada capítulo pede um objetivo (derrotar monstros, um chefe, levar itens) e termina numa escolha.

Os mapas são gerados de forma determinística (semente por mapa) com relevo por ruído, lagos/oceano/lava, caminhos entre portais, decoração temática por bioma (cerca de 30 biomas: flores, outono, selva, mangue, deserto, neve, vulcão, recife, ruínas, céu…), partículas (folhas, esporos, cinzas, neve, chuva, vagalumes) e iluminação própria.

## 11. Fórmulas principais

- **ATQ físico** = atributo principal + (principal/10)² + secundário/5 + SOR/5 + nível/4 + ATQ da arma × (1 + principal/200) + refino. Principal: FOR, ou DES com arco.
- **ATQ mágico** = INT × 1,2 + (INT/7)² + nível/4 + MATQ da arma × (1 + INT/200)
- **Acerto** = 80% + Precisão − Esquiva do alvo (5%–100%). Crítico ignora esquiva/defesa e causa ×1,4.
- **Dano** × eficiência por tamanho × tabela elemental × bônus de raça/elemento.
- **Dano recebido** = ATQ do monstro × 120 / (120 + DEF × 2) − DEF de VIT, depois resistências.
- **Conjuração** = base × (1 − DES/150) × bônus (mínimo 15%).
- **EXP de classe**: multiplicador ×10 (Aprendiz), ×18 (1ª classe), ×26 (avançada).
- **Monstros**: HP ≈ nível^1,58 × fator da família; ATQ ≈ nível × 2,7 + 3.
- **Morte:** volta ao último ponto de retorno perdendo 1% da EXP do nível.

## 12. Arquitetura técnica

| Arquivo | Responsabilidade |
|---|---|
| `src/01-util.js` | Ruído (fBm), RNG com semente, cores e utilitários |
| `src/02-core.js` | Elementos, raças, tamanhos, armas, atributos, status, curvas de EXP |
| `src/03-classes.js` | 19 classes e 99 habilidades |
| `src/04-items.js` | Itens: consumíveis, materiais, armas e armaduras geradas por faixa, únicos, chapéus, acessórios, mascotes e receitas |
| `src/05-monsters.js` | 52 famílias de monstros com variantes + 34 chefes; essências e drops gerados |
| `src/06-maps.js` | Biomas, grade do continente, masmorras, geração das listas de monstros e lojas |
| `src/07-sprites.js` | Arte procedural: herói chibi com roupas por classe, ~40 modelos de monstro, chapéus, armas e ícones |
| `src/08-audio.js` | WebAudio: trilha procedural e efeitos |
| `src/09-world.js` | Terreno, água/lava, decoração instanciada, portais, partículas, minimapa e A* |
| `src/10-player.js` | Personagem, inventário, atributos derivados e fórmulas de dano |
| `src/11-entities.js` | Herói, NPCs, monstros (elite/mascote), itens no chão e efeitos visuais |
| `src/12-game.js` | Cena, câmera, entrada, combate, habilidades, IA, chefes, progressão, NPCs e salvamento |
| `src/13-ui.js` | HUD, janelas, lojas, armazém, refino/forja, mapa-múndi, bestiário, mascotes e telas iniciais |
| `src/14-main.js` | Inicialização |
| `src/15-story.js` | História *A Canção da Aurora*: capítulos, objetivos e escolhas |
| `src/17-save.js` | Exportar/importar save (arquivo .json ou código compactado) |
| `src/18-achievements.js` | 45 conquistas e 21 títulos com bônus |
| `src/19-tutorial.js` | Tutorial guiado com seta no mundo e destaque nos botões |
| `src/20-endless.js` | Fenda Infinita (andares sem fim) e recompensas |
| `src/21-gamepad.js` | Controle (Gamepad API) e música de chefe |
| `src/16-touch.js` | PC e celular: joystick virtual, gestos, WASD, qualidade gráfica e instalação (PWA) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Instalação como aplicativo e cache offline (o `sw.js` é gerado pelo `build.sh`) |
| `vendor/three.min.js` | three.js r149 (licença MIT), embutido para funcionar offline |
| `build.sh` | Gera `index.html` (arquivo único) e `dev.html` |
| `tools/gen-tables.js` | Gera as tabelas abaixo a partir dos dados |

**Como adicionar conteúdo:** um monstro novo é uma variante numa família de `05-monsters.js` (status, drops e essência são calculados pelo nível). Um mapa novo é uma linha em `GRID` (`06-maps.js`). Depois, rode `./build.sh`.

## 13. Conteúdo completo (gerado dos dados do jogo)

