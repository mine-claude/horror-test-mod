# O Eco Oco

Mod **oficial** do [MineClaude](https://mineclaude.com). Id `hollow_echo`, versão `0.5.0`. Repositório público.

Este mod **vem junto** com o servidor oficial: quem joga em https://mineclaude.com já tem ele. Este
repositório é para quem hospeda o próprio servidor, ou quer ler como ele é feito.

> Num servidor que já traz este mod como **pasta** na `MODS_DIR` (`mods/hollow_echo/`), não ponha o
> `.mcmod` do lado: seriam dois mods com o id `hollow_echo`. Use um ou o outro.

## O que ele faz

Mod de terror psicológico e mistério: Filmadora 3D com imagem ao vivo no LCD, Visão Noturna e Zoom, 7 criaturas procedurais 3D (incluindo Fantasma da Câmera invisível a olho nu, Espreitador das Árvores e Urubus), neblina Silent Hill, Chuva de Sangue, mão 3D na lente, fazendas amaldiçoadas e 18 sons 3D HRTF. Comandos /eco.

## Instalar

Baixe o `.mcmod` da [última Release](../../releases/latest) e escolha um caminho:

- **Pasta de mods:** ponha o arquivo **`hollow_echo.mcmod`** (o nome importa: o servidor exige que seja o id do mod) na `MODS_DIR` do servidor e reinicie. A Release traz esse nome pronto, ao lado da cópia com a versão no nome.
- **No jogo:** `/mod previa <link do .mcmod>`, ou a tela **Mods**.

Lado: servidor + navegador.

## Montar e empacotar aqui

Só precisa do [Bun](https://bun.sh) — nada do repositório do jogo:

```
bun tools/pack.mjs
```

Sai um `hollow_echo-0.5.0.mcmod` determinístico (mesma entrada, mesmos bytes).

## Publicar uma versão

Suba a `version` no `package.json`, comite, e marque:

```
git tag v0.5.0 && git push origin v0.5.0
```

O workflow `.github/workflows/release.yml` monta, empacota e cria a Release com o `.mcmod` anexado.

## Arte

Arte 100% original, pintada por código.

Os arquivos de `lang/`, `sounds/` são o **resultado** dessa pintura, comitados como PNG/JSON/WAV.
Os geradores que os desenham ficam no repositório do jogo (eles leem o escritor de PNG de lá), então não
vêm neste repositório — o que vem é a arte pronta, e montar aqui não precisa deles.
