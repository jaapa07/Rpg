# Ecos de Aurora — RPG 2.5D offline

RPG de ação em 3D (personagens, monstros e cenário modelados e animados no **Blender**, com texturas fotográficas, dia e noite, chuva e efeitos de cinema; estilo Desenho e sprites 2D opcionais) feito com **three.js**, **100% offline** e com conteúdo original. É inspirado no gênero dos MMORPGs isométricos clássicos: você evolui o personagem, troca de classe, coleta equipamentos e cartas e caça monstros num continente enorme.

![Título](docs/img/titulo.jpg)

## Como jogar

### No PC

1. Baixe o repositório (ou só o arquivo `index.html`).
2. Abra o **`index.html`** no navegador (Chrome, Edge, Firefox ou Safari).

Pronto. É um arquivo único, sem servidor e sem internet. O progresso fica salvo no próprio navegador.

### No celular (e como aplicativo no PC)

O jogo tem controles de toque e pode ser **instalado** como aplicativo (PWA), que abre em tela cheia e funciona offline:

1. Publique pelo GitHub Pages: no repositório, **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**. Em um ou dois minutos o jogo fica em **https://jaapa07.github.io/Rpg/** (com R maiúsculo, igual ao nome do repositório).
2. Abra esse link no celular **na horizontal**.
3. Instale:
   - **Android (Chrome):** botão **📲 Instalar jogo** na tela de título, ou menu ⋮ → *Instalar app*.
   - **iPhone/iPad (Safari):** *Compartilhar* → *Adicionar à Tela de Início*.
   - **PC (Chrome/Edge):** ícone de instalar na barra de endereço.

Depois de instalado, o jogo abre mesmo sem internet. O progresso fica salvo no aparelho; para continuar em outro, use **Opções → Exportar save** e, no outro aparelho, **Importar save** (arquivo ou código).

Em celulares mais fracos, escolha **Gráficos: Baixa** em Opções (menos enfeites e partículas, visão mais curta, sem sombras e limite de 30 FPS).

**Controles de toque:** joystick no canto esquerdo para andar (ou toque no chão), toque num monstro para atacar, botão ⚔️ ataca o mais próximo, 🪑 senta, ⟲ ⟳ giram a câmera, pinça com dois dedos dá zoom e girar dois dedos gira a câmera. Toque numa habilidade ou item para usar ou pôr na barra; segure um atalho para esvaziá-lo. Em **Opções** dá para ligar/desligar os controles de toque e escolher a qualidade gráfica (Alta, Média ou Baixa para celulares mais fracos).

## O que tem

| | |
|---|---|
| 🗺️ **Mundo** | Continente em grade 8×6: **5 cidades**, **43 campos** de 92–110 tiles e **13 masmorras** com 30 andares. São 78 mapas e cerca de 50 biomas (cerejeiras, jade, fiorde, recife abissal, terra dos gigantes, abismo estelar…). |
| 👾 **Monstros** | **242 espécies** (53 famílias esculpidas uma a uma, com pelo, escamas, penas, garras, presas e juntas que dobram), **34 chefes** com ataques telegrafados e monstros **elite** com aura dourada. |
| ⚔️ **Itens** | **1.262 itens**: 233 armas (12 tipos, incluindo soqueiras, instrumentos e grimórios; 10 materiais, versões elementais e únicas), armaduras, escudos, capas, calçados, 34 chapéus visíveis, acessórios e consumíveis. |
| 👕 **Equipamento visível** | Armadura (pesada, leve ou mística), calçado, escudo, capa, chapéu e arma mudam o personagem, em 3 níveis visuais conforme o material. Armas com refino +7 ou mais brilham. **6 conjuntos** (Lobo do Norte, Sentinela de Prata, Véu da Lua, Escama Rubra, Sombra da Noite e Guarda da Aurora) dão bônus com 2 e 3 peças. A ficha e a dica de cada item mostram o personagem em 3D vestindo a peça. |
| 🃏 **Essências (cartas)** | Uma por monstro (242), encaixadas em equipamentos com espaços. Há um álbum no Bestiário. |
| 🔨 **Ferreiro** | Refino até +10 com risco de quebra, e **forja** com 241 receitas a partir de minérios. |
| 🧙 **Classes** | Aprendiz → **14 classes** (Guardião, Arcanista, Patrulheiro, Clérigo, Ladino, Mercador, Espadachim, Invocador, **Lutador**, **Pistoleiro**, **Bárbaro**, **Herdeiro Dracônico**, **Druida** e o **Super Aprendiz**, que usa as habilidades de todas as primeiras classes e vai até classe 99) → **29 classes avançadas** (Samurai, Ninja, Xamã, Paladino, Necromante, **Sábio**, **Saqueador**, **Dançarino**, **Guerreiro Celeste**, **Médium das Almas**, **Rebelde**, **Artilheiro**, **Destruidor**, **Senhor da Guerra**, **Cavaleiro Dragão**, **Ilusionista**, **Metamorfo**, **Guardião do Bosque**…) → **29 classes Transcendentes** (Shogun, Lich, Santo, **Lenda do Gatilho**, **Titã da Fúria**, **Senhor dos Dragões**, **Mestre das Ilusões**, **Arquidruida**…), liberadas pela **Provação da Transcendência** (classe nv 50 + nível 70: 3 ondas e um Guardião). São **mais de 300 habilidades**: **invocações** (lobos, golems, dragões, almas, torres, manadas, clones), **zonas** no chão (meteoros, minas, espinhos, estandartes, portais), **raios e balas em cadeia**, **teleporte**, **transformações** (urso, felino, dragão, titã), **escudos**, **parar o tempo**, **Fúria** (mais dano com HP baixo) e **Fraqueza** (+25% de dano no alvo). Armas novas: **Pistola** e **Chicote**. |
| 🎣 **Atividades** | **Pesca** com minijogo (26 peixes por região, até na lava, com álbum e recordes) · **coleta** de ervas e minérios nos mapas · **baús escondidos** em cada mapa (cuidado com mímicos) · **culinária** com 8 pratos de bônus · **3 missões diárias** · **Arena** com ondas infinitas, campeões e loja de medalhas · **eventos do mundo** (Slime Dourado, Chuva de Estrelas, Invasão) · **6 montarias** (até +55% de velocidade). |
| 🌳 **Cenário** | Árvores variadas por bioma (carvalho, bétula, salgueiro, cerejeira em flor), grama, flores, samambaias, cogumelos, troncos, juncos e vitórias-régias; cidades com feira, poço, moinho de vento girando, estátua, acampamento com fogueira e placas. |
| 📖 **História com escolhas** | *A Canção da Aurora*: 12 capítulos contados pela Cronista. Cada capítulo termina numa decisão entre **Coração** e **Ambição** que dá recompensas diferentes e libera finais distintos. O jogo tem **começo e fim de verdade**: um **prólogo em cenas** apresenta o mundo e o objetivo (reunir os **12 fragmentos da Canção**, sempre visíveis no canto da tela), e ao vencer o último chefe vem o **epílogo do seu final** (Coração, Ambição ou Viajante), os **créditos**, um resumo da sua partida e a marca **⭐ Zerado** na tela inicial. Depois disso, o pós-jogo continua. |
| 🌄 **Visual realista** | Chão, rocha, madeira, telha e reboco com **texturas fotográficas** e relevo · grama em lâminas, árvores com folhas recortadas · água com profundidade, ondas e espuma, lava que brilha · **dia e noite** (ciclo de 22 min) com postes acesos, nuvens, estrelas e **chuva** com poças · sombras de contato, brilho e cor de cinema na qualidade *Alta* · personagens de **proporção adulta** com roupas com dobras, cabelo em mechas e armas detalhadas · monstros com **pelo, escamas, casca ou pedra** · o que fica na frente do herói some num recorte. Em **Opções → Estilo** dá para voltar ao **Desenho**. |
| 🌳 **Cenário vivo** | Árvores, arbustos e grama **balançam com o vento** (mais forte nas regiões de tempestade e montanha), com sombras que acompanham; **borboletas** voam pelos campos e **bandos de pássaros** cruzam o céu com piados. O cenário também mistura árvores, arbustos e pedras do **KayKit Forest Nature Pack** (Kay Lousberg, licença CC0), convertidos pelo nosso exportador do Blender e recoloridos com a paleta de cada região. |
| 🧭 **Guia e pausa** | Tela inicial com o **panorama do Vale de Aurora** · um **aro dourado** no minimapa aponta a Cronista, o próximo portal ou o monstro do objetivo, com a rota mais curta entre mapas · **Pausa (U)** mostra progresso, rota, próximas classes e habilidades, talentos e um botão de salvar · **Pulso de Aurora (V)**, liberado após o capítulo 1: recupera HP (10% + 1% por capítulo) e 10% de SP, recarga de 60 s · o save é validado ao importar e o jogo guarda uma **cópia anterior** que pode ser recuperada na tela inicial. |
| 🌟 **Talentos** | A cada 10 níveis você escolhe 1 entre 3 talentos (27 no total) que definem o seu estilo. |
| 🦸 **Heróis** | Cinco heróis prontos na criação — **Viajante**, **Cavaleiro da Aurora**, **Maga Arcana**, **Guardiã Lanceira** e **Arqueira Florestal** — com rosto anime, cabelo em mechas e traje próprio. O traje vale para qualquer classe e pode ser trocado na ficha do personagem (**C**); arma, escudo e chapéu equipados continuam aparecendo. |
| 🎭 **Criação** | 10 penteados, 14 cores de cabelo, 6 tons de pele, 8 cores de olhos, **8 rostos** e **4 expressões** (dá para trocar depois em Opções), **7 origens** (com bônus e itens iniciais) e **4 dificuldades**. |
| 🧪 **Status** | Veneno, queimadura, congelamento, atordoamento, cegueira, lentidão e silêncio. 10 elementos, 10 raças e 3 tamanhos. |
| 🐾 **Mascotes** | 16 mascotes domesticáveis com bônus. |
| 🎓 **Tutorial** | Passo a passo guiado para personagens novos, com seta no mundo e destaque nos botões (pode pular). |
| 🏆 **Conquistas e títulos** | 52 conquistas com recompensas e 21 títulos; o título escolhido aparece junto ao nome e dá um bônus. |
| 🌀 **Fim de jogo** | **Fenda Infinita** (a partir do nível 60): andares sem fim, cada vez mais fortes, com chefe a cada 5 andares, recorde salvo e baús com equipamentos únicos. Depois do 99, a EXP vira **Nível Lenda** (+0,4% de ATQ, ATQ mágico e HP por nível). |
| 💾 **Save portátil** | Exporte o progresso (arquivo ou código) e importe em outro aparelho. |
| 🎮 **Controle** | Funciona com controle de Xbox, PlayStation ou genérico, no PC e no celular. |
| 🧭 **Jornada (G)** | **Guilda dos Caçadores**: a Capitã Brisa dá cartazes de **procurados** (monstros nomeados e muito mais fortes, marcados em vermelho no minimapa), com **rank E→S**, insígnias e loja (Tônico do Caçador, Tomo do Veterano com +1 atributo, únicos e a montaria **Raposa Celestial** no rank S) · **43 mirantes**, um por mapa de campo, com um feixe de luz azul, uma história da região e +1% de EXP permanente a cada 5 · **Maestria**: derrote 50 de uma espécie (3 de um chefe) para causar +10% de dano contra ela · painel com a **porcentagem do jogo completo** em 13 categorias e **próximos passos** sugeridos para o seu nível · 12 conquistas e 6 títulos novos. |
| ✨ **Sensação de jogo** | Arco visível em cada golpe, pausa de impacto e tremida de câmera em críticos e golpes finais, monstros que recuam e se achatam ao apanhar e surgem com animação, poeira nos passos, caminhada no ritmo da velocidade, zeny flutuando ao derrotar, vinheta vermelha com HP baixo, janelas animadas e **poção automática** com HP baixo (desligável em Opções). |
| 🏘️ **Cidades** | Loja, ferreiro, mestre de classes, curandeira, guia de portais, armazém, quadro de caçadas, a Cronista (história), o **Pescador**, a **Cozinheira**, a **Mestra da Arena** e a **Domadora** (montarias). |
| 🎵 **Som** | Trilha procedural por região (incluindo temas para Sakura, Jade, mar, Bosque Lunar, Abismo, Terra dos Gigantes e a Fenda) e **música de chefe**, mais efeitos sintetizados com WebAudio. |

| | |
|---|---|
| ![Vila](docs/img/vila.jpg) | ![Selva](docs/img/selva.jpg) |
| ![Vulcão](docs/img/vulcao.jpg) | ![Masmorra](docs/img/masmorra.jpg) |
| ![Mapa-múndi](docs/img/mapa-mundi.jpg) | ![Combate](docs/img/combate.jpg) |
| ![Criação com origem e dificuldade](docs/img/criacao.jpg) | ![Floresta das Cerejeiras](docs/img/sakura.jpg) |
| ![História com escolhas](docs/img/historia.jpg) | ![Recife Abissal e o Kraken](docs/img/abissal.jpg) |
| ![Tutorial guiado](docs/img/tutorial.jpg) | ![Conquistas e títulos](docs/img/conquistas.jpg) |
| ![Fenda Infinita](docs/img/fenda.jpg) | ![No celular](docs/img/celular.jpg) |
| ![Heróis 3D modelados no Blender](docs/img/herois-3d.jpg) | ![Monstros 3D animados](docs/img/monstros-3d.jpg) |
| ![Cenário 3D (árvores, pedras, casas)](docs/img/cenario-3d.jpg) | ![Classes e invocações](docs/img/classes.jpg) |
| ![Conjuntos de equipamento](docs/img/conjuntos.jpg) | ![Loja](docs/img/loja.jpg) |
| ![Pesca](docs/img/pesca.jpg) | ![Montaria](docs/img/montaria.jpg) |

## Controles

| Ação | Comando |
|---|---|
| Andar / atacar | Clique no chão / no monstro · **Espaço** ataca o mais próximo |
| Andar (teclado) | **WASD** ou setas |
| Câmera | Botão direito + arrastar ou **Q/E** · roda do mouse para zoom |
| Habilidades e itens | **1–9** (arraste para a barra) |
| Sentar | **X** |
| Pausa e evolução / Pulso de Aurora | **U** / **V** (no celular, os botões no painel do personagem) |
| Interagir (colher, minerar, abrir baú, pescar) | **F** (no celular, o botão ✋/🎣 que aparece) |
| Montar / desmontar | **R** (no celular, 🐎) |
| Janelas | **C** personagem · **I** inventário · **K** habilidades · **M** mapa · **J** caçadas · **B** bestiário · **P** mascotes · **T** talentos · **H** conquistas · **L** atividades · **O** opções |
| Controle | Analógico esquerdo anda, direito gira a câmera · **A** ataca/conversa · **B** cancela/fecha · **X/Y/LB/RB/LT/RT** atalhos 1–6 · direcional ↑←→ atalhos 7–9, ↓ senta · **Start** personagem · **Select** mapa |

## Documentação

[`docs/referencias-e-design.md`](docs/referencias-e-design.md) reúne as referências de game design usadas como inspiração, as mecânicas e fórmulas do jogo, a arquitetura e as tabelas completas de mapas, monstros, classes, habilidades e itens (geradas dos dados).

## Desenvolvimento

```bash
./build.sh            # gera index.html (arquivo único) e dev.html (scripts separados)
./tools/build-doc.sh  # regenera docs/referencias-e-design.md
```

O código fica em `src/` (os arquivos são carregados na ordem numérica). Para editar, abra `dev.html` e recarregue a página.

### Modelos 3D (Blender)

Personagens, monstros e cenário são modelados, articulados (esqueleto) e animados por scripts do **Blender** em `tools/blender/`:

| Arquivo | Conteúdo |
|---|---|
| `human.py` | herói e NPCs: corpo esculpido por campos de distância (rosto, mãos, túnica com dobras, botas), penteados, rosto anime com olhos em camadas, roupas das classes, armas, escudo, capas e pesos suaves nas juntas |
| `herois.py` | os cinco heróis: trajes (camisa, túnica, casaco, placas, corpete), botas, capa, cintos com fivela e penteados em mechas, tranças e dreads |
| `equip.py` | equipamentos visíveis: armaduras em 3 níveis, calçados, escudos, capas, armas de nível alto e peças dos conjuntos |
| `hero.py` | 34 chapéus, armas menores e animações-base usadas por `human.py` |
| `escultura.py` | ferramentas de escultura: corpo em pele contínua (campos de distância), pintura com bordas limpas, pesos suaves, olhos com pálpebras, bocas, dentes, chifres, garras, tufos de pelo, penas e asas de membrana |
| `bipede.py` | esqueleto dos bípedes com cotovelos e joelhos, passada, golpe, braços, pernas e mãos |
| `monstros1.py` · `monstros2.py` · `monstros3.py` | as 53 famílias de monstros: quadrúpedes, goblin e dragão · bípedes · plantas, insetos, alados, espíritos, aquáticos e chefes flutuantes |
| `monsters.py` | esqueletos e animações de base (gelatina, voador, flutuante, muitas pernas, planta, corrente) e as versões simples antigas |
| `mk.sh` | refaz modelos em paralelo: `tools/blender/mk.sh mob_cat mob_dragon` |
| `props.py` | 17 objetos de cenário: árvores, pinheiros, palmeiras, cactos, cogumelos, corais, pedras, cristais, pilares, tochas, postes, casas, fonte |
| `kaykit.py` | converte 24 modelos do **KayKit Forest Nature Pack** (CC0, em `tools/blender/assets/kaykit_forest/` com a licença) para o formato do jogo, trocando a textura de paleta por papéis de cor recoloríveis |
| `eam.py` / `common.py` | geometria, esqueleto, exportador compacto (posições int16, ossos, quadros a 15 fps) |

```bash
pip install bpy scikit-image meshoptimizer   # Blender como módulo Python (sem interface)
python tools/blender/build.py    # gera src/22-modeldata.js (todos os modelos)
python tools/blender/build.py mob_cat prop_house   # refaz só alguns
python tools/blender/build.py --blend              # também salva .blend em tools/blender/out/
./build.sh
```

**Moradores-bicho (`tools/blender/bichos.py` + `src/38-bichos.js`)** — os 14 moradores são animais: cabeça e cauda esculpidas no Blender, com as roupas, os chapéus e as animações do jogo. Cores, olhos e tamanho de cada espécie ficam na tabela `BICHOS`; para trocar a espécie de um morador, basta mudar `bicho: '...'` no visual dele. No modo clássico 2D eles continuam humanos.

![Moradores-bicho](docs/img/moradores-bicho.jpg)

**Personagens prontos (`tools/prontos/`)** — um `.glb` com textura e sem esqueleto vira herói jogável: o script tira armas soldadas ao corpo, calcula os pesos, leva o corpo para a pose do jogo e grava malha (3 níveis de detalhe) e texturas em `src/36-pronto-<heroi>.js`. Os cinco heróis usam esse caminho; neles, rosto, cabelo e cores vêm do modelo, e arma, escudo e chapéu continuam trocáveis.

```bash
python tools/prontos/prontos.py via caminho/do/viajante.glb
```

![Os cinco heróis](docs/img/herois-prontos.jpg)

![Viajante: antes e agora](docs/img/viajante-pronto.jpg)

![Cavaleiro e Maga: antes e agora](docs/img/cavaleiro-maga-prontos.jpg)

As texturas de `src/00-texturas.js` são geradas por `tools/textures/build.py` (recebe a pasta com as imagens 1K do Poly Haven). O visual realista fica em `src/33-realista.js`.

No estilo **Desenho**, os modelos usam sombreamento cartoon (toon) com contorno preto; nos dois estilos há cores por parte (cabelo, roupa, chapéu e arma mudam com o equipamento). Em **Opções → Visual** dá para voltar ao **2D clássico** (sprites). Na qualidade *Baixa*, contornos e sombras são desligados; na *Média*, só o cenário fica sem contorno.

## Licenças

- Código e conteúdo do jogo: originais deste repositório.
- [Blender](https://www.blender.org/) (bpy), usado só para gerar os modelos: licença GPL; os modelos gerados são conteúdo original do projeto.
- Texturas fotográficas do cenário: [Poly Haven](https://polyhaven.com/), CC0.
- [three.js](https://threejs.org/) r149, em `vendor/three.min.js`: licença MIT.
