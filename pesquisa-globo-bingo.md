# Pesquisa: bingo com globo que gira e solta a bolinha

Pesquisado em 20/12/2026. São quatro frentes, cada uma em uma seção abaixo.

## Resumo e recomendação

- **Quem decide o número é o servidor.** O número é sorteado no servidor com RNG criptográfico (`crypto.randomInt` e Fisher–Yates) e fica registrado. O globo só **encena** esse resultado. Isso deixa o sorteio auditável, sincroniza todos os jogadores e evita vício da física. Se quiser, dá para acrescentar commit-reveal, que é publicar antes o hash da semente.
- **Qual globo copiar.** A gaiola de arame com manivela é a mais reconhecível. Ela tem uma concha que captura uma bola, uma canaleta e uma bandeja. A sequência da animação: aceleração, as bolas sobem pela parede e despencam, a concha captura uma bola, a bola rola pela rampa, balança e mostra o número. O som é chocalho de plástico contra metal.
- **Stack:**
  - **3D:** Three.js ou React Three Fiber com Rapier. São 75 esferas dinâmicas dentro de uma casca cinemática feita de colisores convexos, com uma abertura de saída. Use passo fixo e CCD, e InstancedMesh no celular. Na saída, a bola sorteada segue por uma trajetória controlada. A referência mais próxima é o Lotto Simulator: https://lottosimulator.app/math-tech/
  - **2D, mais barato:** SVG com GSAP MotionPath, ou Matter.js para a mistura com a saída coreografada. Se for usar Lottie ou Rive, o número vai sobreposto.
- **Aspecto legal no Brasil:** bingo com aposta e prêmio cai no art. 50 da LCP. O PL 2234/2022 ainda está em tramitação, e a Lei 14.790/2023 trata só de quota fixa. Promoção comercial e operação filantrópica precisam de autorização prévia (Lei 5.768). Um modo de entretenimento sem aposta é o caminho mais seguro, mas isso não substitui a análise de um advogado.

---

# 1. Como funcionam os globos reais

### 1. Globo ou gaiola giratória com manivela

**Como mistura.** A gaiola de arame gira em torno de um eixo horizontal. As bolas sobem junto à parede por um trecho e depois caem, escorregam e colidem umas com as outras. O movimento é irregular: elas não acompanham a gaiola como se estivessem presas a ela.

**Como sai uma bola.** Em um modelo manual comercial, uma pequena concha com contrapeso captura uma bola durante a rotação e a entrega a uma canaleta. A capacidade da concha limita a captura; a gravidade conduz a bola para fora. O operador lê o número e pode colocá-la em uma bandeja de conferência. A geometria exata varia entre gaiolas. [Thomas and Anca — Bingo Cage](https://www.thomasandanca.co.uk/bingo-machines-accessories/bingo-accessories/bingo-cage-check-tray-balls.html)

**Para animar.** Comece com a manivela acelerando e mantenha uma rotação manual ligeiramente irregular. Deixe as bolas acumularem na parte inferior, serem levantadas e despencarem em pequenos grupos. A concha aparece, captura uma bola e a entrega à rampa; a bola rola, dá um pequeno balanço ao parar e mostra o número. Use chocalho de plástico contra metal, pequenos impactos desencontrados e um som separado para a bola na canaleta.

**Ritmo sugerido para a interface:** cerca de 2–4 segundos de mistura, mais 1–2 segundos para saída e apresentação. É uma proposta de animação, não uma especificação medida da gaiola.

### 2. Sorteador pneumático — *air mix*

**Como mistura.** Um soprador impulsiona ar pela parte inferior de uma câmara transparente. As bolas leves sobem, colidem e retornam por trajetórias irregulares; o globo geralmente fica parado. A agitação pode continuar enquanto os números são apresentados. [Jisun — LP500](https://www.jisun-arcade.com/products/lp500-air-mix-bingo-lottery-machine)

**Como sai uma bola.** Uma válvula abre o caminho de saída do ar para um tubo estreito. O fluxo carrega uma bola para cima até um cabeçote ou receptáculo de exposição. Uma comporta ou trava controla a passagem e retém a selecionada; em uma especificação, o cabeçote comporta uma única bola. Outra configuração conduz as bolas por tubos até posições de exibição. Não é necessário representar uma “sucção” separada: o que importa visualmente é o fluxo de ar através do tubo. [Loteria da Flórida — especificação](https://files.floridalottery.com/exptkt/RFP-AirMixBallMachines.pdf#page=24), [especificação DLB](https://dlb.lk/front_attachment/1697779379Bid_Document_compressed.pdf#page=34)

**Para animar.** Faça o ventilador ganhar força, com as bolas deixando o fundo em momentos diferentes. Mostre um clique de válvula, uma única bola subindo pelo tubo, uma breve batida no limitador e a chegada ao suporte ou trilho. O áudio combina um sopro contínuo com batidas leves e irregulares no acrílico; reduza-o gradualmente se o soprador desligar.

**Ritmo:** mistura e intervalo entre seleções são configuráveis. Como referência de um produto específico, a Jisun anuncia **15 segundos para um ciclo completo**, mas isso não estabelece uma duração universal por bola. Para a interface, 3–5 segundos de mistura e 1–2 segundos de transporte são um ponto de partida visual. [Jisun — 1P420V](https://www.jisun-arcade.com/products/air-mix-lottery-machine-custom-led-logo)

### 3. Tambor com pás e seleção por gravidade — *gravity pick*

**Como mistura.** A câmara transparente pode permanecer parada enquanto pás ou braços motorizados movimentam as bolas. No Halogen, por exemplo, dois braços giram em sentidos opostos; no Onyx, pás giratórias fazem a mistura. As bolas são empurradas, sobem um pouco e caem novamente. [Smartplay — Halogen](https://www.smartplay.com/lottery-products/lottery-draw-machines/halogen), [Smartplay — Onyx](https://www.smartplay.com/lottery-products/lottery-draw-machines/onyx)

**Como sai uma bola.** No Onyx, a seleção ocorre por uma saída na parte inferior da câmara, pela ação da gravidade, com temporizadores que controlam a quantidade e o intervalo entre seleções. Para representar uma seleção individual compreensível, anime uma portinhola que abre sobre uma passagem com espaço para uma bola e fecha depois que ela cai na canaleta. **Essa portinhola é uma proposta visual compatível com o princípio de gravidade; a página do Onyx não detalha sua geometria interna.** Em outra solução patenteada, uma porta deslizante libera bolas por aberturas inferiores para canaletas individuais. O Halogen II usa ainda uma solução diferente, descrita pelo fabricante como um tubo seletor com eixo ascendente. [Patente US4834385A](https://patents.google.com/patent/US4834385A/en), [Smartplay — perguntas frequentes](https://www.smartplay.com/frequently-asked-questions)

**Para animar.** Mantenha a cúpula fixa e deixe as pás visíveis sob as bolas. Use ruído de motor, batidas suaves e irregulares, um clique na abertura e o som da bola rolando até uma bandeja ou posição numerada. Bolas de espuma podem soar mais abafadas que bolas rígidas.

**Ritmo sugerido:** 3–5 segundos de mistura e aproximadamente 1–2 segundos para a queda e a apresentação. O intervalo real depende do modelo e da programação.

### Referências

- [Bingo Cage / Machine — Manor Press, YouTube](https://www.youtube.com/watch?v=TB8N3E27ZsU) — vídeo do fabricante com uma gaiola manual; útil para observar manivela e movimento das bolas.
- [Bingo Cage, Check-tray & Balls — Thomas and Anca](https://www.thomasandanca.co.uk/bingo-machines-accessories/bingo-accessories/bingo-cage-check-tray-balls.html) — descreve a concha com contrapeso, a canaleta e a bandeja.
- [LP500 Air Mix Bingo Lottery Machine — Jisun](https://www.jisun-arcade.com/products/lp500-air-mix-bingo-lottery-machine) — imagens da câmara, da bandeja lateral e descrição dos intervalos configuráveis.
- [Air Mix Lottery Machine 1P420V — Jisun](https://www.jisun-arcade.com/products/air-mix-lottery-machine-custom-led-logo) — imagens e vídeo de operação com tubo de apresentação; informa um ciclo anunciado de 15 segundos.
- [Air-Mix Lottery Ball-Drawing Machines — Florida Lottery](https://files.floridalottery.com/exptkt/RFP-AirMixBallMachines.pdf#page=24) — especifica a passagem por tubo transparente até o receptáculo de exibição.
- [Halogen II Lottery Machine — Smartplay, YouTube](https://www.youtube.com/watch?v=QbiWLFRw54M) — demonstração do fabricante de uma máquina de mistura mecânica.
- [Halogen II Operation — Smartplay, Vimeo](https://vimeo.com/400697937) — vídeo de operação básica, útil para estudar a sequência.
- [Onyx — Smartplay](https://www.smartplay.com/lottery-products/lottery-draw-machines/onyx) — descreve pás, saída inferior por gravidade e temporização ajustável.
- [Random Ball Selector Apparatus — patente US4834385A](https://patents.google.com/patent/US4834385A/en) — ilustra uma solução de pás, porta deslizante e canaletas.
- [RaceTrack — Smartplay](https://www.smartplay.com/lottery-products/lottery-draw-machines/racetrack) — exemplo alternativo de mistura por ar, liberação individual e apresentação em posições numeradas.

### Incertezas

- Não encontrei uma faixa de **RPM** suficientemente documentada para generalizar entre máquinas. As durações sugeridas acima são escolhas de animação, não medições dos vídeos.
- A forma da concha, da trava e do transporte até o expositor varia por modelo. Uma válvula aberta não garante sozinha a seleção individual: um procedimento documentado exige que o operador a feche após a seleção para evitar a subida de mais bolas. [Procedimento de sorteio](https://documents.theblackvault.com/documents/sss/SSS-NationalLottery.pdf#page=25)
- Os vídeos foram localizados pela pesquisa e descritos a partir das informações disponíveis nas páginas; não fiz uma análise quadro a quadro.

Pesquisa concluída com páginas de fabricantes, especificações, patente e vídeos. Nenhum arquivo foi alterado; não houve testes de código. A principal limitação são os tempos e detalhes internos que os fabricantes não publicam.


---

# 2. 3D na web com física

A referência mais próxima do bingo desejado é o **Lotto Simulator**: ele documenta uma câmara com até 90 bolas, saída física, rotor e portinhola. Para um produto com resultado auditável, eu começaria com sorteio no servidor e usaria a física para a apresentação.

| Nome | URL | Tecnologia | O que mostra | Licença / atualização |
|---|---|---|---|---|
| Lotto Simulator — Mathematics & Technology | [Artigo técnico](https://lottosimulator.app/math-tech/) | Three.js + Rapier | Globo esférico com *trimesh*, 5 a 90 bolas, rotor cinemático, ar e saída com portinhola. O autor afirma que vence a bola que sai fisicamente. | Licença do aplicativo não identificada; data de atualização não informada. |
| 3D Lottery Simulation | [GitHub](https://github.com/steller102/3d-lottery) | Three.js + PHY.js | Máquina de loteria com bolas, controles e simulação física, segundo o README. | 0 estrelas; README declara MIT, mas o arquivo de licença precisa ser confirmado; última atualização indisponível na consulta. |
| Gacha Machine | [GitHub](https://github.com/gametail/gacha-machine) | Three.js, TypeScript, modelos Blender | Máquina 3D com cápsulas e sorteio por raridade; oferece também versão em vídeo. A seleção é descrita como aleatória e ponderada. | 3 estrelas; licença não identificada; última atualização indisponível. |
| Lotto Drum | [Demo ZumiLabs](https://zumilabs.com/games/lotto/) | Motor não identificado | Simulador de loteria 3D com bolas e suportes para resultados, segundo a descrição da página. | Licença e atualização não informadas. |
| Projeto de loteria no fórum Three.js | [Discussão e link para demo](https://discourse.threejs.org/t/seeking-help-with-3d-lottery-project-need-ideas-for-ball-display/81816) | Three.js | Discussão sobre como apresentar a bola após sua saída; uma resposta aponta para uma demo de RNG semelhante. | Discussão de abril de 2025; licença da demo não identificada. A demo vinculada não pôde ser inspecionada diretamente. |
| Bingo Balls | [Demo](https://boytchev.github.io/etudes/threejs/bingo-balls.html) · [explicação](https://boytchev.github.io/etudes/) · [repositório](https://github.com/boytchev/etudes) | Three.js + Canvas API | Gera texturas das bolas de bingo na inicialização; referência visual, sem comprovação de gaiola ou sorteio físico. | Repositório: 159 estrelas; licença não identificada; última atualização indisponível. |
| Galton Board | [GitHub](https://github.com/kws/galton-board-js) | Three.js + cannon-es + Lit | Bolas simuladas colidem com pinos e caem em compartimentos. Útil para estudar colisões e distribuição, embora não seja um globo. | MIT; 1 estrela; última atualização indisponível. |
| Chain Reaction | [GitHub e demo](https://github.com/AndreFrelicot/chainreaction) | Babylon.js + Havok/WASM | Laboratório com muitas bolas e colisões, inclusive em celulares; permite pré-calcular e reproduzir a simulação. É uma referência de escala, não uma máquina de bingo. | MIT; 2 estrelas; projeto criado em dezembro de 2026; data do último commit indisponível. |
| Opsify 3D Lottery | [Página do produto](https://codecanyon.net/item/opsify-3d-lottery-game/65849474?s_rank=1) | React + Three.js | Produto comercial que anuncia bolas com física e sorteio com RNG criptográfico. A página não esclarece como a bola selecionada é conduzida à saída. | Comercial; página indica atualização recente, sem data precisa verificada. |
| Física no PlayCanvas | [Documentação](https://developer.playcanvas.com/user-manual/physics/) | PlayCanvas + Ammo.js/Bullet | Alternativa para construir a máquina com corpos rígidos, colisores e juntas; não é uma implementação pronta de bingo. | Documentação online; data de atualização não informada. |

As estrelas são as exibidas nas páginas consultadas e podem mudar. As datas dos últimos commits não ficaram disponíveis na consulta; não as inferi a partir da data de indexação das páginas.

### Técnicas recomendadas

**Resultado e apresentação.** Há evidência de duas abordagens, com graus diferentes de detalhe:

- No **Lotto Simulator**, o autor declara que a bola que atravessa a saída determina o resultado. Isso produz uma simulação coerente visualmente, mas não demonstra, por si só, que cada número tenha igual probabilidade: posição inicial, geometria, parâmetros e comportamento numérico podem introduzir viés. Também pode haver espera ou travamento na saída.
- No **Gacha Machine**, o README descreve uma seleção aleatória ponderada associada à animação. Ele exemplifica seleção algorítmica, mas não comprova que uma bola específica seja fisicamente guiada até a saída. O **Opsify** anuncia RNG criptográfico e física, sem explicar publicamente essa ligação.

Para o bingo, recomendo escolher uniformemente entre os números restantes **no servidor**, registrar o resultado e depois apresentá-lo: misturar as bolas com física e conduzir a escolhida por uma trajetória controlada até a saída. Isso facilita sincronização entre clientes, recuperação e auditoria, mas a apresentação deve deixar claro que é uma animação do sorteio. Um RNG forte isoladamente não garante justiça se o servidor ou o processo puderem ser manipulados.

**Colisores.** Comece com 75 corpos dinâmicos de colisão esférica. Para um globo visualmente giratório, teste um corpo cinemático com paredes compostas por caixas ou segmentos convexos, deixando uma abertura para a saída. Um único *convex hull* da esfera fecharia o interior, portanto não serve como casca oca. Outra opção é uma câmara fixa em *trimesh* com rotor cinemático interno, como no Lotto Simulator. O Rapier desaconselha *trimeshes* em corpos **dinâmicos** e sugere decomposição convexa para formas não convexas; a solução cinemática ainda precisa ser testada na versão escolhida. [Documentação de colisores do Rapier](https://www.rapier.rs/docs/user_guides/javascript/colliders/)

**Estabilidade.** Use passo de física fixo, acumulação de tempo e limite de passos por quadro; experimente subpassos menores quando bolas ou paredes se moverem rápido. Ative CCD nas bolas quando necessário contra obstáculos móveis: ele tem custo e não elimina todos os casos de atravessamento. Controle velocidade, espessura das paredes e abertura da saída, e teste a passagem de uma única bola. [CCD no Rapier](https://www.rapier.rs/docs/user_guides/javascript/rigid_body_ccd/) · [parâmetros de integração](https://github.com/dimforge/rapier/blob/master/website/docs/user_guides/templates/integration_parameters.mdx)

**Mobile com 75 bolas.** Compartilhe geometria e materiais; avalie `InstancedMesh` para reduzir chamadas de desenho, com atlas ou outra estratégia para números distintos. Reduza resolução de renderização, sombras e transparência em aparelhos mais fracos. Meça separadamente tempo de física e renderização em dispositivos reais: 75 bolas são um alvo para benchmark, não uma garantia de desempenho. Se necessário, mova a física para um worker ou pré-calcule a apresentação. [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)

**Escolha de stack.** Three.js ou React Three Fiber com Rapier é um ponto de partida coerente com a referência mais próxima. Cannon-es tem um exemplo útil no Galton Board; PlayCanvas oferece Ammo.js integrado. A documentação mais antiga do Babylon também cita Cannon, Ammo e Oimo, enquanto o exemplo Babylon encontrado usa Havok. Não encontrei evidência suficiente para recomendar Oimo especificamente para uma gaiola móvel. [Babylon e motores de física](https://github.com/BabylonJS/Documentation/blob/master/content/communityExtensions/editor/physics/usingPhysics.md)

### Incertezas

- Não confirmei um exemplo aberto que **pré-selecione uma bola numerada e demonstre como guiá-la fisicamente** até a saída. Essa parte é recomendação de projeto.
- Não encontrei uma implementação específica de gaiola de bingo em React Three Fiber ou PlayCanvas que pudesse confirmar; as referências dessas stacks são técnicas ou alternativas.
- As licenças ausentes, a licença declarada pelo README do 3D Lottery e as datas dos últimos commits devem ser verificadas antes de reutilizar código ou assets.
- A pesquisa foi documental: não executei as demos nem medi desempenho. Nenhum arquivo foi alterado. A consulta direta à API do GitHub e a inspeção de uma demo vinculada falharam.


---

# 3. Alternativas leves (2D, SVG, Lottie, vídeo)

Para um sistema web de bingo, eu começaria por **SVG + GSAP**, com uma animação desenhada para revelar o número recebido do sistema. É uma forma controlável de criar um globo convincente sem simulação 3D em tempo real. Se o comportamento imprevisível das bolas for parte essencial da experiência, Matter.js é o próximo caminho a prototipar.

Em todas as opções, a aplicação deve receber ou determinar o resultado antes da revelação; a animação então apresenta esse resultado. Assim, o visual não precisa decidir o sorteio.

### 1. Física 2D em canvas: Matter.js, Planck.js ou Box2D

Construa a borda interna do globo com pequenos segmentos de colisão, deixando um trecho removível como saída. As bolas são corpos circulares; o desenho do globo e seus reflexos ficam em uma camada visual separada. O aro pode girar enquanto a física movimenta as bolas.

Para revelar um número predeterminado com consistência, use a simulação para a mistura e, na saída, faça uma transição controlada para uma bola com o número recebido. Se os números ficarem legíveis durante toda a mistura, será necessário também controlar a identidade e a posição da bola selecionada; deixar a física escolher sozinha qual passa pelo buraco não garante o resultado desejado.

**Esforço:** médio a alto. **Qualidade:** movimento orgânico e variado; aparência depende do acabamento gráfico.

Referências:

- [How to create an air blowing effect with JavaScript](https://www.mihailgaberov.com/how-to-create-an-air-blowing-effect-with-javascript) — exemplo especialmente próximo: usa Matter.js, bolas e limites circulares invisíveis. Precisa de adaptação para abertura e saída controlada.
- [Falling 2D objects with Matter.js](https://oscarbeamish.com/lab/falling-2d-objects/) — demonstra colisões, canvas e código para objetos que caem e se acumulam.
- [Chaotic Waterwheel with Planck](https://johnhearn.github.io/posts/2019-06-02-simulate-chaotic-water-wheel-with-planck/index.html) — exemplo com Planck, baseado em Box2D, de roda giratória e escoamento por aberturas; não é um globo de bingo pronto.

### 2. CSS/SVG com GSAP ou Web Animations

Desenhe o globo em SVG com gradientes, brilho, arcos e uma grade que gira para sugerir profundidade. Anime algumas bolas em trajetórias curvas diferentes, alternando tamanho e camadas para sugerir distância. Na revelação, uma bola percorre uma trajetória até a saída e o número é inserido como texto SVG ou HTML.

A mistura pode ter pequenas variações de velocidade e trajetória, mesmo sendo coreografada. Isso mantém o controle sobre a duração e evita depender de colisões para fazer a bola correta sair.

**Esforço:** médio, incluindo ilustração e ajustes de movimento. **Qualidade:** média a alta, conforme a arte e a coreografia. **Número:** texto dinâmico na bola que sai.

Referências:

- [GSAP MotionPath](https://gsap.com/docs/v3/Plugins/MotionPathPlugin/) — documentação para mover um elemento ao longo de um caminho SVG, com controle de orientação e progresso.
- [Making Complex SVG Animations with GSAP](https://learnspace.blog/blog/making-complex-svg-animations-with-gsap/) — exemplo de elementos em órbita e caminhos SVG; útil como base para o movimento, embora não seja um globo de bingo.

### 3. Lottie ou Rive

Uma pessoa de motion design pode criar o giro, a mistura e a saída como animação vetorial. A aplicação inicia a sequência quando recebe o resultado.

- **Lottie:** a opção mais simples e portátil é deixar a bola de saída sem número e sobrepor texto HTML/SVG sincronizado com ela. Outra possibilidade é escolher um arquivo específico para cada número.
- **Rive:** o arquivo pode ser preparado com estados e uma propriedade de texto vinculada aos dados da aplicação; o sistema define o número e aciona a revelação. Isso exige que o arquivo tenha sido construído para receber esses dados.

**Esforço:** baixo a médio para integrar um arquivo adequado; médio para criar uma animação personalizada. **Qualidade:** alta quando bem desenhada. **Número:** sobreposição, seleção de arquivo ou propriedade dinâmica preparada no Rive.

Referências:

- [BINGO Machine Animation — LottieFiles](https://lottiefiles.com/animation/bingo-machine-animation_13098372) — referência visual diretamente relacionada a uma máquina de bingo; confirme formato, edição e licença antes de adotá-la.
- [Bingo Balls Lottie Animations Pack](https://lottiefiles.com/marketplace/bingo-balls-animation-pack_295042) — pacote com mais de 75 animações de bolas numeradas, útil para selecionar uma bola correspondente ao resultado.
- [Spin & Win! — Rive Marketplace](https://rive.app/marketplace/18486-34744-spin-and-win/) — exemplo interativo de máquina de caça-níqueis com máquina de estados; demonstra a técnica, não um globo de bingo.
- [LottieFiles or Rive](https://lottiefiles.com/blog/lottie-animations/lottiefiles-or-rive) — comparação dos formatos e descrição do vínculo de dados do Rive, inclusive para texto.

### 4. Vídeo ou sprite pré-renderizado com número sobreposto

Produza antecipadamente o giro e a saída como vídeo ou sequência de imagens. A aplicação reproduz a animação e posiciona uma bola ou um número dinâmico sobre a região de saída. Para facilitar o alinhamento, a bola pode sair sem número e terminar parada em uma posição fixa, onde o resultado aparece.

Um vídeo pode oferecer acabamento muito realista com pouco processamento de cena; uma sprite sheet oferece controle explícito dos quadros, mas pode consumir bastante memória e armazenamento. Em ambos os casos, o peso final depende da resolução, duração e compressão.

**Esforço:** baixo a médio na integração, mais o custo de produzir a animação. **Qualidade:** potencialmente muito alta. **Número:** camada de texto ou bola dinâmica sincronizada com a saída.

Referências:

- [Animate a Compressed Sprite Atlas in a Phaser Game](https://www.thepolyglotdeveloper.com/blog/2020/08/animate-compressed-sprite-atlas-phaser-game/) — mostra reprodução de quadros de um atlas e como reagir ao fim da animação.
- [BINGO Machine Animation — LottieFiles](https://lottiefiles.com/animation/bingo-machine-animation_13098372) — referência para o tipo de animação a produzir; a página, por si só, não confirma que esse arquivo específico seja adequado para a sobreposição proposta.

### 5. Engines e bibliotecas 2D: Phaser, PixiJS ou Godot

Essa opção faz mais sentido se o bingo também tiver salas, interações e outras cenas de jogo. O globo pode combinar sprites, trajetórias ou física 2D; a bola de saída recebe o número da aplicação. Phaser e PixiJS atendem ao ecossistema web; Godot oferece exportação web e para aplicativos móveis.

**Esforço:** médio a alto, principalmente se a engine for introduzida apenas para o globo. **Qualidade:** média a alta, dependendo dos assets. **Número:** texto ou textura dinâmica na bola controlada pela cena.

Referências:

- [Blotter — Online Multiplayer Godot Bingo](https://cormacsomerville.com/portfolio/blotter/) — exemplo concreto de bingo 2D multijogador em Godot, com animações e acesso ao projeto; não afirma ter o globo solicitado.
- [GPU Animated Spritesheet from Atlas — Phaser](https://www.phaser.io/oss/examples/v4.1.0/game%20objects/sprite%20gpu%20layer/view/gpu-animated-spritesheet-from-atlas) — exemplo oficial de animação por atlas aplicável ao globo ou às bolas.
- [Exporting for the Web — Godot](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html) — documentação de exportação e ressalvas de desempenho e carregamento em dispositivos móveis.

### Comparação

| Abordagem | Esforço | Qualidade visual | Controle do número sorteado |
|---|---|---|---|
| Física 2D | Médio–alto | Movimento orgânico; acabamento depende da arte | Alto com saída coreografada; física pura não garante qual bola sairá |
| CSS/SVG + GSAP ou Web Animations | Médio | Média–alta; profundidade simulada | Alto: texto dinâmico na bola da trajetória de saída |
| Lottie ou Rive | Baixo–médio para integrar; médio para criar | Alta com animação personalizada | Alto com sobreposição; no Rive, também por propriedade preparada no arquivo |
| Vídeo ou sprites pré-renderizados | Baixo–médio, além da produção do asset | Potencialmente muito alta | Alto com bola ou texto sobreposto e sincronizado |
| Phaser, PixiJS ou Godot | Médio–alto | Média–alta, conforme os assets | Alto: a cena controla a bola e seu texto |

### Incertezas

- Não encontrei uma referência verificada que reúna **globo giratório, colisões e abertura** como solução pronta. Os exemplos de física são bases para adaptação.
- Não confirmei se a animação de máquina da LottieFiles permite editar o número ou exportar os formatos necessários; verifique também a licença e as condições comerciais.
- Não localizei, nesta pesquisa, um exemplo específico de bingo para PixiJS ou Phaser. As referências acima demonstram técnicas aplicáveis e um bingo em Godot.
- “Mais leve” depende do arquivo e do dispositivo: vale comparar tamanho transferido, memória e fluidez de um pequeno protótipo nos celulares esperados.

**Entrega:** pesquisa concluída com referências para as cinco abordagens. Nenhum arquivo foi alterado; a verificação consistiu em pesquisa web, sem testes de implementação.


---

# 4. Sistema de bingo, sorteio justo e legislação

### 1. Sistemas de bingo no GitHub

O ponto de partida mais completo encontrado é o **verhese/bingo**: reúne painel do sorteador, cartelas, conferência e comunicação em tempo real. Os demais ajudam a comparar a organização de salas e a experiência multiplayer.

| Projeto | Stack e recursos documentados | Estrelas e licença | Última atualização |
|---|---|---|---|
| [verhese/bingo](https://github.com/verhese/bingo) | Next.js, Node.js, WebSocket e PostgreSQL. Tem salas, painel administrativo, cartelas imprimíveis, sorteio, histórico e conferência de alegação de bingo. O README atual descreve autenticação administrativa e persistência. | 0 estrelas; MIT. | Data do último commit não ficou visível na consulta. |
| [sumeet57/tambolagame](https://github.com/sumeet57/tambolagame) | React, Tailwind, Node.js e Socket.IO. Tem sessões multiplayer, geração de cartelas, chamada automática e detecção de vencedores por padrões. | 5 estrelas; MIT. | Data do último commit não ficou visível na consulta. |
| [eufelipemateus/game-bingo](https://github.com/eufelipemateus/game-bingo) | Node.js, Express e WebSocket. O README descreve geração de cartela, sorteio pelo servidor e conferência quando o jogador pede bingo. | 16 estrelas; CC-BY-4.0. | Data do último commit não ficou visível na consulta. |

**Referências — por que são úteis:**

- [verhese/bingo — GitHub](https://github.com/verhese/bingo) — visão integrada do sistema e de suas rotas. Correção da minha atualização anterior: uma versão mais recente do README descreve PostgreSQL e autenticação; a referência encontrada inicialmente estava desatualizada.
- [Tambola Game — GitHub](https://github.com/sumeet57/tambolagame) — fluxo de entrada por código, cartelas e padrões de vitória.
- [game-bingo — GitHub](https://github.com/eufelipemateus/game-bingo) — exemplo brasileiro de mensagens entre cliente e servidor. A licença indicada é CC-BY-4.0; vale avaliar sua adequação antes de reutilizar código.
- [finalcut/bingo — GitHub](https://github.com/finalcut/bingo) — referência adicional de salas, QR code e estado controlado pelo servidor. A página consultada não identificou licença; portanto, não presuma permissão de reutilização.

Estrelas e descrições são retratos das páginas consultadas em **20/12/2026**. As datas dos últimos commits não puderam ser confirmadas pelo acesso disponível; não devem ser confundidas com a data de indexação dos resultados de busca.

### 2. Variantes e conferência da cartela

| Variante | Cartela | Padrões de vitória |
|---|---|---|
| **75 bolas**, comum nos EUA | Grade 5×5, com colunas B-I-N-G-O: 1–15, 16–30, 31–45, 46–60 e 61–75. Uma versão comum tem centro livre e 24 números. | Conforme o regulamento: linha, coluna, diagonal, outros desenhos ou cartela cheia. |
| **90 bolas**, comum no Reino Unido e também encontrada no Brasil | Grade 3×9, com cinco números por linha: 15 números e 12 espaços vazios. | Uma linha, duas linhas ou cartela cheia, conforme as etapas anunciadas. |

No Brasil, **quina** pode designar uma sequência de cinco posições completadas; **linha** e **cartela cheia** também são nomes usados para padrões ou etapas. É importante definir o significado na configuração da partida: no 75 bolas, por exemplo, uma linha que passa pelo centro livre pode exigir quatro números sorteados mais a casa livre; no 90 bolas, cada linha tem cinco números e quatro espaços vazios.

Para conferir um vencedor, o servidor deve identificar a cartela e a etapa, comparar as posições exigidas com o histórico de números já chamados e tratar casas livres ou vazias segundo a variante. Também deve definir antecipadamente o que acontece com **empates no mesmo número**, alegações tardias e várias etapas na mesma rodada. A marcação visual do jogador, sozinha, não comprova o resultado.

**Referências — por que são úteis:**

- [Swisslos — regras gerais de bingo](https://static.swisslos.ch/media/en/swisslos/terms-and-rules/online-bingo-products-general-terms-of-participation.pdf) — especifica grades e faixas de números de 75 e 90 bolas.
- [Hey Bingo — regras de 75 bolas](https://www.heybingo.com/bingo-75-ball) — ilustra centro livre, colunas e padrões de vitória.
- [verhese/bingo — modos e conferência](https://github.com/verhese/bingo) — exemplo de etapas configuráveis e verificação de alegações.

### 3. Sorteio justo e auditável

Uma arquitetura possível é manter o **servidor como autoridade do sorteio** e usar a animação do globo para apresentar a bola que ele já selecionou:

1. Gerar aleatoriedade criptograficamente forte no servidor. No navegador, `crypto.getRandomValues()` fornece valores criptograficamente fortes; em Node.js, `crypto.randomInt()` fornece inteiros em intervalo e evita viés de módulo.
2. Embaralhar as bolas disponíveis com **Fisher–Yates**, escolhendo uniformemente o índice permitido em cada etapa. Isso produz uma ordem sem repetição; a uniformidade depende da implementação e da fonte aleatória.
3. Registrar a partida, a sequência efetivamente anunciada e os eventos relevantes para posterior conferência.
4. Para auditoria pública, estudar um esquema **commit-reveal**: publicar antes da partida o hash de uma semente secreta do servidor; incorporar uma semente independente dos jogadores após esse compromisso e um identificador/nonce; ao final, revelar a semente do servidor e permitir que qualquer pessoa reproduza a sequência pelo algoritmo publicado.

O compromisso ajuda a verificar se a semente revelada corresponde à previamente comprometida e se a sequência é reproduzível. **Isso, sozinho, não comprova distribuição imparcial nem impede cancelamentos seletivos**, escolha oportunista de entradas ou outros problemas operacionais. A regra para contribuições dos jogadores e partidas canceladas precisa ser pública e auditável.

**Referências — por que são úteis:**

- [MDN — `Crypto.getRandomValues()`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues) — descreve a fonte aleatória criptográfica disponível na Web.
- [Node.js — `crypto.randomInt`](https://nodejs.org/download/nightly/v28.0.0-nightly202611301726c3bd19/docs/api/crypto/crypto-module-methods-and-properties.html) — documenta inteiros aleatórios e a prevenção de viés de módulo; o link consultado é de documentação *nightly*.
- [NIST — Fisher–Yates shuffle](https://xlinux.nist.gov/dads/HTML/fisherYatesShuffle.html) — definição do embaralhamento.
- [Shuffle — esquemas de compromisso](https://help.shuffle.com/en/articles/9286047-provably-fair-commitment-schemes) — exemplo de sementes de servidor e cliente, nonce e revelação posterior em jogos online.
- [GLI-19, versão 4.0 — sistemas de jogos interativos](https://gaminglabs.com/wp-content/uploads/2026/11/GLI-19-v4.0-Standards-for-Interactive-Gaming-Systems.pdf) — referência técnica de 2026 para reprodução independente e limites do *provably fair*; não é, por si só, uma autorização brasileira.

### 4. Situação jurídica no Brasil

**Consulta realizada em 20/12/2026; os marcos abaixo distinguem a data da norma ou tramitação.** Isto é um resumo das fontes, não uma conclusão jurídica sobre um produto específico.

- **1941 — Lei das Contravenções Penais, art. 50:** tipifica estabelecer ou explorar jogo de azar em lugar público ou acessível ao público, com ou sem pagamento de entrada. O § 3º inclui jogo em que ganho e perda dependem exclusiva ou principalmente da sorte. Um relatório do Senado enquadra o bingo nessa descrição. [Lei no Senado](https://legis.senado.leg.br/norma/528775/publicacao/15771787); [relatório da CPI dos Bingos](https://www.senado.gov.br/comissoes/CPI/Bingos/RelFinalBingos.pdf).
- **29/12/2023 — Lei 14.790:** trata das **apostas de quota fixa**, com definições e requisitos próprios. Sua existência não é autorização geral para explorar bingo. [Lei 14.790/2023 — Planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14790.htm).
- **17/12/2025 e situação consultada em 20/12/2026 — PL 2234/2022:** o projeto propõe disciplinar jogos e apostas, incluindo bingo. O Senado registra rejeição de requerimento de urgência em 17/12/2025 e informa que o projeto **segue em tramitação, pronto para deliberação do plenário**; não consta como lei sancionada na página consultada. [Acompanhamento do PL — Senado](https://www25.senado.leg.br/web/atividade/materias/-/materia/154401?hidemenu=true).
- **1971, com alteração de 2020 — promoções comerciais:** a Lei 5.768 prevê autorização prévia para distribuição gratuita de prêmios a título de propaganda, nas modalidades e condições legais. O texto também veda operações que configurem jogo de azar ou bingo e a distribuição ou conversão dos prêmios em dinheiro. Uma autorização para promoção comercial, portanto, não deve ser tratada como autorização genérica para bingo. [Lei 5.768 compilada — Planalto](https://planalto.gov.br/ccivil_03/leis/l5768compilado.htm); [orientações do Ministério da Fazenda](https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas/promocao-comercial/promocao-comercial/).
- **1971, redação atual — operações filantrópicas:** o art. 4º da Lei 5.768 prevê autorização prévia para certas distribuições de prêmios por organizações da sociedade civil com finalidade de arrecadação para manutenção ou custeio. Isso **não estabelece uma liberação automática de qualquer “bingo beneficente”**. [Lei 5.768 — Planalto](https://planalto.gov.br/ccivil_03/leis/l5768compilado.htm); [quem pode realizar operações filantrópicas — Fazenda](https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas/promocao-comercial/promocao-comercial/quem-pode-realizar-operacoes).
- **Entretenimento sem prêmio em dinheiro:** as fontes consultadas não sustentam uma autorização geral baseada apenas nessa característica. O art. 50 menciona a dependência de ganho e perda e a exploração em local público ou acessível; a classificação depende dos detalhes concretos. A ausência de prêmio em dinheiro, isoladamente, não resolve todas as questões.

### Incertezas

- As **datas exatas do último commit** dos projetos não ficaram disponíveis na consulta; seria necessário verificar o histórico diretamente antes de escolher uma base.
- As fontes de regras não estabelecem uma definição brasileira única para “quina”; convém validá-la com o público e o regulamento pretendido.
- A situação do PL pode mudar após a consulta. Para uma operação concreta, inclusive beneficente ou sem prêmio em dinheiro, as fontes não substituem análise jurídica dos detalhes.

Pesquisa concluída com referências para os quatro temas. **Arquivos alterados:** nenhum. **Verificação:** consulta às páginas dos projetos, documentação técnica e fontes oficiais; não houve execução de código. **Limitações:** datas de commits indisponíveis e enquadramento jurídico dependente dos fatos.


---

