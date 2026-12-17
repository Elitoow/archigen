# ArchiGen

ArchiGen é um playground experimental privado para geração procedural determinística de exteriores arquitetônicos. Gera malhas editáveis em metros, mostra a edificação em WebGL e exporta GLB, JSON do projeto e relatório geométrico.

> Esta é uma implementação independente preparada para o portfólio de Elito Pavi. Os arquivos históricos Architecture Studio/Core foram consultados somente em leitura; nenhum código, modelo ou textura histórica foi copiado para este workspace.

## Executar localmente

Requisitos: Node.js 20.19+ ou 22.12+ e npm. Este workspace foi executado com Node 26.13.0 e npm 11.20.0.

```sh
npm ci
npm test
npm run dev
```

Abra o endereço local informado pelo Vite. Para gerar e verificar o subdiretório do GitHub Pages:

```sh
npm run build
npm run preview -- --port 4373
```

Depois abra `http://127.0.0.1:4373/archigen/`. `npm run test:e2e` executa as verificações no Chromium e salva capturas reais em `captures/`.

## Recursos presentes

- Seis presets entre as famílias residencial, comercial e vertical.
- Planta, quantidade e altura de pavimentos, janelas e proporções da porta, quatro composições de janelas, cobertura, dez papéis de material editáveis e seed reproduzível.
- Órbita 3D, vistas frontal e superior, zoom e modo aramado.
- As aberturas da fachada são vazios reais na malha da parede; molduras e vidros são geometrias separadas. Portas residenciais permanecem abertas até o piso.
- Coberturas plana, de uma água, duas águas e quatro águas. A cobertura de quatro águas em planta retangular usa cumeeira; em planta quadrada converge em um ápice.
- Medidas de malhas/primitivas, vértices, triângulos, materiais, aberturas, estimativa de buffers, tempo de geração, tamanho do GLB exportado e volume.
- Galeria reproduzível com até quatro modelos de variantes reais e limites explícitos de geometria e estimativa de memória.
- Importação e gravação local de JSON, exportação GLB binária e relatório geométrico. O Chromium verifica os bytes baixados e o Khronos glTF Validator independente valida seis GLBs gerados.
- Sem chamadas de rede em tempo de execução, uploads, analytics ou telemetria. JSON importado é limitado a 1 MiB, normalizado pelo esquema conhecido e processado no navegador.

## Geometria e limites

Os eixos são X largura, Y para cima e Z profundidade; medidas em metros. A planta é centrada na origem. Seed e parâmetros normalizados determinam a posição das aberturas e os buffers de malha.

O gerador produz somente a casca externa, sem ambientes interiores. Aberturas de parede são espaços ausentes da malha. Molduras de portas não têm soleira inferior. Vidros de janelas e vitrines são caixas rasas separadas, não conjuntos construtivos validados. As superfícies inclinadas das coberturas são intencionalmente abertas; paredes de frontão, caixas de parede e lajes são sólidos fechados. A validação verifica atributos finitos, área dos triângulos, índices, normais e limites UV; não comprova que a edificação inteira seja estanque ou estruturalmente correta. A estimativa de buffer é de arrays tipados, não telemetria de memória do navegador/GPU. Os limites de complexidade não garantem memória disponível em cada dispositivo.

Não há interiores, conformidade BIM, análise estrutural, verificação de códigos de obra, desenhos executivos ou cálculo de cargas e materiais. Nenhum edifício foi validado em estrutura ou terreno real. Não são geradas malhas LOD simplificadas, e esta candidata não foi testada com Unity, Unreal, Blender ou Beyond Horizon.

## Formato de dados

O JSON utiliza o esquema `archigen.project`, versão `1`. Consulte [docs/FORMAT.md](docs/FORMAT.md) e [examples/house-gable.json](examples/house-gable.json). Projetos, GLBs e relatórios sintéticos gerados pelo Chromium para as seis formas estão em [examples/exports](examples/exports). Os parâmetros incluem `units`, `axes` fixos, `typology`, `type`, `width`, `depth`, `floors`, `storeyHeight`, `wallThickness`, `slabThickness`, `seed`, cobertura, fachada e cores. Campos desconhecidos são descartados durante a normalização. O sistema rejeita enums inválidos, dimensões incompatíveis, alturas de aberturas que não cabem no pavimento, eixos não suportados e excesso de aberturas.

## Desenvolvimento e validação

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

A suíte cobre esquema e invariantes geométricos, variantes determinísticas, inclinação/beirais/junções de cobertura, JSON inválido, importação local, bytes de GLB/JSON/relatórios baixados, interface mobile, subpath `/archigen/`, requisições externas, leitura GLB independente com conferência de accessors/bounds e validação Khronos. Os workflows CI Windows/Linux e deploy manual GitHub Pages estão preparados, mas não foram executados remotamente. Consulte [docs/FORMAT.md](docs/FORMAT.md), [docs/GEOMETRY.md](docs/GEOMETRY.md), [docs/PROVENANCE.md](docs/PROVENANCE.md) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Proveniência e licença

Esta implementação independente foi desenvolvida com assistência de IA sob direção do proprietário. Os projetos históricos foram consultados em leitura e não foram reutilizados. O proprietário autorizou MIT para o código próprio e os recursos sintéticos de procedência comprovada; consulte [LICENSE](LICENSE). As dependências de terceiros mantêm suas próprias licenças e avisos em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), incluindo o texto MIT do Three.js copiado para a distribuição estática. O validador Khronos é uma dependência de desenvolvimento Apache-2.0 prerelease, identificada nos avisos. Esta é uma candidata experimental; CI remoto e GitHub Pages ainda não foram executados.

## Histórico do projeto

- **Publicação:** repositório criado em 2026-12-07.
- **Linha de origem:** Existem versões e estudos privados anteriores (Architecture Studio P0.6-P0.8); esta edição pública para navegador é uma implementação independente e não os reutilizou. As datas originais não foram verificadas.
- **Último push verificado:** 2026-12-16. Estado: experimental.
- **Desenvolvimento e uso de IA:** A maior parte do código foi gerada com assistentes de IA (incluindo Codex, ChatGPT e Claude) sob a direção do autor; algumas partes foram escritas pelo autor. Não se reivindica autoria linha a linha. Contribuição do autor: requisitos, direção técnica, conhecimento do domínio, testes, avaliação de qualidade, integração e decisões.
- **Limites:** Experimental; limitações e resultados negativos estão documentados.
