# Ecos de Aurora — RPG 2.5D offline

RPG de ação em 2.5D (sprites chibi sobre cenário 3D low-poly) feito com **three.js**, **100% offline** e com conteúdo original. É inspirado no gênero dos MMORPGs isométricos clássicos: você evolui o personagem, troca de classe, coleta equipamentos e cartas e caça monstros num continente enorme.

![Título](docs/img/titulo.jpg)

## Como jogar

### No PC

1. Baixe o repositório (ou só o arquivo `index.html`).
2. Abra o **`index.html`** no navegador (Chrome, Edge, Firefox ou Safari).

Pronto. É um arquivo único, sem servidor e sem internet. O progresso fica salvo no próprio navegador.

### No celular (e como aplicativo no PC)

O jogo tem controles de toque e pode ser **instalado** como aplicativo (PWA), que abre em tela cheia e funciona offline:

1. Publique pelo GitHub Pages: no repositório, **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**. Em um ou dois minutos o jogo fica em `https://<seu-usuário>.github.io/rpg/`.
2. Abra esse link no celular **na horizontal**.
3. Instale:
   - **Android (Chrome):** botão **📲 Instalar jogo** na tela de título, ou menu ⋮ → *Instalar app*.
   - **iPhone/iPad (Safari):** *Compartilhar* → *Adicionar à Tela de Início*.
   - **PC (Chrome/Edge):** ícone de instalar na barra de endereço.

Depois de instalado, o jogo abre mesmo sem internet. O progresso fica salvo no aparelho (cada aparelho tem o seu save).

**Controles de toque:** joystick no canto esquerdo para andar (ou toque no chão), toque num monstro para atacar, botão ⚔️ ataca o mais próximo, 🪑 senta, ⟲ ⟳ giram a câmera, pinça com dois dedos dá zoom e girar dois dedos gira a câmera. Toque numa habilidade ou item para usar ou pôr na barra; segure um atalho para esvaziá-lo. Em **Opções** dá para ligar/desligar os controles de toque e escolher a qualidade gráfica (Alta, Média ou Baixa para celulares mais fracos).

## O que tem

| | |
|---|---|
| 🗺️ **Mundo** | Continente em grade 8×6: **5 cidades**, **43 campos** de 92–110 tiles e **13 masmorras** com 30 andares. São 78 mapas e cerca de 50 biomas (cerejeiras, jade, fiorde, recife abissal, terra dos gigantes, abismo estelar…). |
| 👾 **Monstros** | **242 espécies** (52 famílias), **34 chefes** com ataques telegrafados e monstros **elite** com aura dourada. |
| ⚔️ **Itens** | **1.160 itens**: 233 armas (12 tipos, incluindo soqueiras, instrumentos e grimórios; 10 materiais, versões elementais e únicas), armaduras, escudos, capas, calçados, 34 chapéus visíveis, acessórios e consumíveis. |
| 🃏 **Essências (cartas)** | Uma por monstro (242), encaixadas em equipamentos com espaços. Há um álbum no Bestiário. |
| 🔨 **Ferreiro** | Refino até +10 com risco de quebra, e **forja** com 241 receitas a partir de minérios. |
| 🧙 **Classes** | Aprendiz → 6 classes → **2 caminhos avançados para cada uma** (12 classes avançadas, como Paladino, Necromante, Domador de Feras, Monge, Trovador e Alquimista), com **99 habilidades**. |
| 📖 **História com escolhas** | *A Canção da Aurora*: 12 capítulos contados pela Cronista. Cada capítulo termina numa decisão entre **Coração** e **Ambição** que dá recompensas diferentes e libera finais distintos. |
| 🌟 **Talentos** | A cada 10 níveis você escolhe 1 entre 3 talentos (27 no total) que definem o seu estilo. |
| 🎭 **Criação** | 8 penteados, 14 cores de cabelo, 6 tons de pele, 8 cores de olhos, **7 origens** (com bônus e itens iniciais) e **4 dificuldades**. |
| 🧪 **Status** | Veneno, queimadura, congelamento, atordoamento, cegueira, lentidão e silêncio. 10 elementos, 10 raças e 3 tamanhos. |
| 🐾 **Mascotes** | 16 mascotes domesticáveis com bônus. |
| 🏘️ **Cidades** | Loja, ferreiro, mestre de classes, curandeira, guia de portais, armazém, quadro de caçadas e a Cronista (história). |
| 🎵 **Som** | Trilha procedural por bioma e efeitos sintetizados com WebAudio. |

| | |
|---|---|
| ![Vila](docs/img/vila.jpg) | ![Selva](docs/img/selva.jpg) |
| ![Vulcão](docs/img/vulcao.jpg) | ![Masmorra](docs/img/masmorra.jpg) |
| ![Mapa-múndi](docs/img/mapa-mundi.jpg) | ![Combate](docs/img/combate.jpg) |
| ![Criação com origem e dificuldade](docs/img/criacao.jpg) | ![Floresta das Cerejeiras](docs/img/sakura.jpg) |
| ![História com escolhas](docs/img/historia.jpg) | ![Recife Abissal e o Kraken](docs/img/abissal.jpg) |

## Controles

| Ação | Comando |
|---|---|
| Andar / atacar | Clique no chão / no monstro · **Espaço** ataca o mais próximo |
| Andar (teclado) | **WASD** ou setas |
| Câmera | Botão direito + arrastar ou **Q/E** · roda do mouse para zoom |
| Habilidades e itens | **1–9** (arraste para a barra) |
| Sentar | **X** |
| Janelas | **C** personagem · **I** inventário · **K** habilidades · **M** mapa · **J** caçadas · **B** bestiário · **P** mascotes · **T** talentos · **O** opções |

## Documentação

[`docs/referencias-e-design.md`](docs/referencias-e-design.md) reúne as referências de game design usadas como inspiração, as mecânicas e fórmulas do jogo, a arquitetura e as tabelas completas de mapas, monstros, classes, habilidades e itens (geradas dos dados).

## Desenvolvimento

```bash
./build.sh            # gera index.html (arquivo único) e dev.html (scripts separados)
./tools/build-doc.sh  # regenera docs/referencias-e-design.md
```

O código fica em `src/` (os arquivos são carregados na ordem numérica). Para editar, abra `dev.html` e recarregue a página.

## Licenças

- Código e conteúdo do jogo: originais deste repositório.
- [three.js](https://threejs.org/) r149, em `vendor/three.min.js`: licença MIT.
