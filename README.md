# Ecos de Aurora — RPG 2.5D offline

RPG de ação em 2.5D (sprites chibi sobre cenário 3D low-poly) feito com **three.js**, **100% offline** e com conteúdo original. É inspirado no gênero dos MMORPGs isométricos clássicos: você evolui o personagem, troca de classe, coleta equipamentos e cartas e caça monstros num continente enorme.

![Título](docs/img/titulo.jpg)

## Como jogar

1. Baixe o repositório (ou só o arquivo `index.html`).
2. Abra o **`index.html`** no navegador (Chrome, Edge, Firefox ou Safari).

Pronto. É um arquivo único, sem servidor e sem internet. O progresso fica salvo no próprio navegador.

## O que tem

| | |
|---|---|
| 🗺️ **Mundo** | Continente em grade 6×5: **4 cidades**, **26 campos** de 92–110 tiles e **8 masmorras** com 19 andares. São 49 mapas e cerca de 30 biomas. |
| 👾 **Monstros** | **147 espécies** (37 famílias), **21 chefes** com ataques telegrafados e monstros **elite** com aura dourada. |
| ⚔️ **Itens** | **781 itens**: 167 armas (9 tipos, 10 materiais, versões elementais e únicas), armaduras, escudos, capas, calçados, 26 chapéus visíveis, acessórios e consumíveis. |
| 🃏 **Essências (cartas)** | Uma por monstro (147), encaixadas em equipamentos com espaços. Há um álbum no Bestiário. |
| 🔨 **Ferreiro** | Refino até +10 com risco de quebra, e **forja** com 190 receitas a partir de minérios. |
| 🧙 **Classes** | Aprendiz → 6 classes → 6 classes avançadas, com **69 habilidades** (projéteis, áreas, buffs, furtividade, roubo, cura e status). |
| 🧪 **Status** | Veneno, queimadura, congelamento, atordoamento, cegueira, lentidão e silêncio. 10 elementos, 10 raças e 3 tamanhos. |
| 🐾 **Mascotes** | 10 mascotes domesticáveis com bônus. |
| 🏘️ **Cidades** | Loja, ferreiro, mestre de classes, curandeira, guia de portais, armazém e quadro de caçadas. |
| 🎵 **Som** | Trilha procedural por bioma e efeitos sintetizados com WebAudio. |

| | |
|---|---|
| ![Vila](docs/img/vila.jpg) | ![Selva](docs/img/selva.jpg) |
| ![Vulcão](docs/img/vulcao.jpg) | ![Masmorra](docs/img/masmorra.jpg) |
| ![Mapa-múndi](docs/img/mapa-mundi.jpg) | ![Combate](docs/img/combate.jpg) |

## Controles

| Ação | Comando |
|---|---|
| Andar / atacar | Clique no chão / no monstro · **Espaço** ataca o mais próximo |
| Câmera | Botão direito + arrastar ou **Q/E** · roda do mouse para zoom |
| Habilidades e itens | **1–9** (arraste para a barra) |
| Sentar | **X** |
| Janelas | **C** personagem · **I** inventário · **K** habilidades · **M** mapa · **J** caçadas · **B** bestiário · **P** mascotes · **O** opções |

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
